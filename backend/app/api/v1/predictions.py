    return out | {
        "ready": True,
        "length": round(length),
        "spread": max(1, round(spread)),
        "bilstm": round(length, 1),
        "next_start": rows[-1].start_date + timedelta(days=round(length)),
        "method": method,
        "used": recent,
        "average": round(sum(recent) / len(recent), 1),
        "note": f"Experimental estimate from {method}.",
    }from datetime import timedelta

from fastapi import APIRouter, Depends
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import AuthContext, get_redis, require_consent
from app.db.session import get_session
from app.ml import cycle_lstm
from app.services.records import CycleService

router = APIRouter(prefix="/predictions", tags=["Predictions"])
MIN_LENGTHS = 1  # one completed cycle (two logged period starts)


@router.get("/cycle")
async def predict_cycle(auth: AuthContext = Depends(require_consent("health_tracking")),
                        _ml: AuthContext = Depends(require_consent("ml_processing")),
                        s: AsyncSession = Depends(get_session), r: Redis = Depends(get_redis)):
    rows = await CycleService(s, r).list(auth.user.id, auth.ctx, date_from=None, date_to=None,
                                         limit=13, offset=0)
    rows = sorted(rows, key=lambda c: c.start_date)
    # Gaps outside 15-60 days are most likely missed entries.
    lengths = [c.cycle_length_days for c in rows if c.cycle_length_days and 15 <= c.cycle_length_days <= 60]
    days = [(c.end_date - c.start_date).days + 1 for c in rows if c.end_date]
    out = {"last_start": rows[-1].start_date if rows else None,
           "period_days": round(sum(days) / len(days)) if days else 5,
           "ready": False, "needed": max(0, MIN_LENGTHS - len(lengths))}
    if len(lengths) < MIN_LENGTHS or not cycle_lstm.PATH.exists():
        return out
    length, spread = cycle_lstm.predict(lengths)
    recent = lengths[-6:]
    method = "BiLSTM model"
    return out | {"ready": True, "length": round(length), "spread": max(1, round(spread)), "bilstm": round(length, 1),
                  "next_start": rows[-1].start_date + timedelta(days=round(length)),
                  "method": method, "used": recent, "average": round(sum(recent) / len(recent), 1), "note": f"Experimental estimate from {method}."}
