"""Wellness chat over the user's own records. Uses the Anthropic API when ANTHROPIC_API_KEY is set."""
import asyncio
import json
import os
import re
import urllib.request
from collections import Counter
from datetime import date, timedelta

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthContext, get_redis, require_consent
from app.api.v1.predictions import predict_cycle
from app.db.session import get_session
from app.services.records import CycleService, SymptomService

router = APIRouter(prefix="/chat", tags=["Chat"])
SYSTEM = ("You are WellHer's friendly AI assistant. Answer any question the person asks, on any topic. "
          "For facts about this person, use only the records below and say when they are missing. "
          "Do not diagnose. Suggest a doctor for severe or unusual symptoms. Be clear and reasonably brief.\nRECORDS:\n")


class Question(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    share_with_ai: bool = False
    history: list[dict[str, str]] = Field(default_factory=list, max_length=10)


def ask(key: str, system: str, messages: list) -> str:
    body = {"model": "claude-haiku-5-5", "max_tokens": 900, "system": system,
            "messages": messages}
    req = urllib.request.Request("https://api.anthropic.com/v1/messages", json.dumps(body).encode(),
                                 {"x-api-key": key, "anthropic-version": "2023-06-01",
                                  "content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as res:
        return "".join(b.get("text", "") for b in json.load(res)["content"])


def ask_local(system: str, messages: list, fmt: str | None = None) -> str:
    """Free AI running on this computer through Ollama. Nothing leaves the machine."""
    body = {"model": os.environ.get("OLLAMA_MODEL", "llama3.2"), "stream": False,
            "messages": [{"role": "system", "content": system}, *messages]}
    if fmt:
        body |= {"format": fmt, "options": {"temperature": 0}}
    req = urllib.request.Request("http://127.0.0.1:11434/api/chat", json.dumps(body).encode(),
                                 {"content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as res:
        return json.load(res)["message"]["content"]


def phase_today(p: dict) -> str:
    """Cycle day and phase worked out from the logs and the BiLSTM length (same rule as the screens)."""
    if not p["last_start"]:
        return "No period is logged yet, so I cannot tell your phase. Please log your last period."
    day = (date.today() - p["last_start"]).days + 1
    length = p["length"] if p["ready"] else 28
    source = "BiLSTM estimate" if p["ready"] else "assuming a 28-day cycle"
    if day > length:
        return (f"You are on day {day}. Your period was expected around day {length + 1} ({source}), so it may be late. "
                "If it has started, please log it.")
    phase = ("menstrual" if day <= p["period_days"] else "follicular" if day < length - 16
             else "ovulation" if day <= length - 13 else "luteal")
    return (f"You are on day {day} of your cycle, likely in the {phase} phase. Your next period is expected around "
            f"{p['last_start'] + timedelta(days=length):%d %B} ({source}). This is an estimate.")


@router.post("")
async def chat(q: Question, auth: AuthContext = Depends(require_consent("health_tracking")),
               ml: AuthContext = Depends(require_consent("ml_processing")),
               s: AsyncSession = Depends(get_session), r: Redis = Depends(get_redis)):
    cycles = await CycleService(s, r).list(auth.user.id, auth.ctx, date_from=None, date_to=None,
                                           limit=6, offset=0)
    logs = await SymptomService(s, r).list(auth.user.id, auth.ctx, date_from=None, date_to=None,
                                           symptom_code=None, limit=60, offset=0)
    facts = (f"Today is {date.today()}. Period start dates: " + (", ".join(str(c.start_date) for c in cycles) or "none")
             + ". Symptom counts: "
             + (", ".join(f"{k} {n}" for k, n in Counter(x.symptom_code for x in logs).most_common()) or "none"))
    status = phase_today(await predict_cycle(auth, ml, s, r))
    # Phase and date questions are answered from the calculation, so a language model cannot get them wrong.
    if re.search(r"(my|am i).*\bphase\b|\bphase\b.*\bam i\b|my cycle day|my next period|when.*my period", q.message, re.IGNORECASE):
        return {"reply": status, "source": "bilstm"}
    facts += ". " + status
    # Earlier turns give the model the thread of the conversation.
    turns = [{"role": h["role"], "content": h["content"][:2000]} for h in q.history[-10:]
             if h.get("role") in ("user", "assistant") and h.get("content")]
    turns.append({"role": "user", "content": q.message})
    key = os.environ.get("ANTHROPIC_API_KEY")
    if key and q.share_with_ai:
        try:
            return {"reply": await asyncio.to_thread(ask, key, SYSTEM + facts, turns), "source": "ai"}
        except (OSError, KeyError, ValueError):
            pass
    try:
        return {"reply": await asyncio.to_thread(ask_local, SYSTEM + facts, turns), "source": "local-ai"}
    except (OSError, KeyError, ValueError):
        pass
    return {"reply": "The AI model is not running (open Ollama). " + status, "source": "records"}


CODES = ("cramps", "headache", "fatigue", "bloating", "nausea", "back_pain", "acne", "irritability", "cravings")


class Sentence(BaseModel):
    text: str = Field(min_length=1, max_length=500)


@router.post("/symptoms")
async def find_symptoms(q: Sentence, auth: AuthContext = Depends(require_consent("health_tracking"))):
    """The local language model picks symptoms from a sentence. Nothing is saved here."""
    system = ("List the symptoms the person says they have now. Ignore denied or past ones. "
              f"Use only these codes: {', '.join(CODES)}. Reply as JSON: {{\"symptoms\": []}}")
    try:
        reply = await asyncio.to_thread(ask_local, system, [{"role": "user", "content": q.text}], "json")
        found = json.loads(reply)["symptoms"]
        return {"symptoms": [c for c in CODES if c in found], "source": "model"}
    except (OSError, KeyError, ValueError, TypeError):
        return {"symptoms": [], "source": "unavailable"}
