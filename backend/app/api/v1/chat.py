    facts = (
        "Period start dates: "
        + (", ".join(str(c.start_date) for c in cycles) or "none")
        + ". Symptom counts: "
        + (
            ", ".join(
                f"{k} {n}"
                for k, n in Counter(x.symptom_code for x in logs).most_common()
            )
            or "none"
        )
    )"""Wellness chat over the user's own records. Uses the Anthropic API when ANTHROPIC_API_KEY is set."""
import asyncio
import json
import os
import urllib.request
from collections import Counter

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthContext, get_redis, require_consent
from app.db.session import get_session
from app.services.records import CycleService, SymptomService

router = APIRouter(prefix="/chat", tags=["Chat"])
SYSTEM = ("You are WellHer's wellness companion. Use only the records given for personal facts and say "
          "when there is too little data. Never diagnose. Suggest a doctor for severe or unusual symptoms. "
          "Answer in under 120 words.\nRECORDS:\n")


class Question(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    share_with_ai: bool = False


def ask(key: str, system: str, message: str) -> str:
    body = {"model": "claude-haiku-5-5", "max_tokens": 400, "system": system,
            "messages": [{"role": "user", "content": message}]}
    req = urllib.request.Request("https://api.anthropic.com/v1/messages", json.dumps(body).encode(),
                                 {"x-api-key": key, "anthropic-version": "2023-06-01",
                                  "content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as res:
        return "".join(b.get("text", "") for b in json.load(res)["content"])


@router.post("")
async def chat(q: Question, auth: AuthContext = Depends(require_consent("health_tracking")),
               s: AsyncSession = Depends(get_session), r: Redis = Depends(get_redis)):
    cycles = await CycleService(s, r).list(auth.user.id, auth.ctx, date_from=None, date_to=None,
                                           limit=6, offset=0)
    logs = await SymptomService(s, r).list(auth.user.id, auth.ctx, date_from=None, date_to=None,
                                           symptom_code=None, limit=60, offset=0)
    facts = ("Period start dates: " + (", ".join(str(c.start_date) for c in cycles) or "none")
             + ". Symptom counts: "
             + (", ".join(f"{k} {n}" for k, n in Counter(x.symptom_code for x in logs).most_common()) or "none"))
    key = os.environ.get("ANTHROPIC_API_KEY")
    if key and q.share_with_ai:
        try:
            return {"reply": await asyncio.to_thread(ask, key, SYSTEM + facts, q.message), "source": "ai"}
        except (OSError, KeyError, ValueError):
            pass
    return {"reply": "AI chat is off or unavailable. From your records: " + facts, "source": "records"}
