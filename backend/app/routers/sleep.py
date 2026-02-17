import uuid
from datetime import date, timedelta
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.sleep import SleepLog
from app.routers.users import get_current_user_id
from app.schemas.sleep import SleepLogCreate, SleepLogResponse

router = APIRouter(prefix="/sleep", tags=["sleep"])


@router.post("", response_model=SleepLogResponse)
async def create_sleep_log(
    log_data: SleepLogCreate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    log = SleepLog(user_id=user_id, **log_data.model_dump(exclude_none=True))
    db.add(log)
    await db.commit()
    await db.refresh(log)
    return log


@router.get("", response_model=List[SleepLogResponse])
async def get_sleep_logs(
    days: int = 14,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    since = date.today() - timedelta(days=days)
    result = await db.execute(
        select(SleepLog)
        .where(SleepLog.user_id == user_id, SleepLog.sleep_date >= since)
        .order_by(desc(SleepLog.sleep_date))
    )
    return result.scalars().all()


@router.delete("/{log_id}", status_code=204)
async def delete_sleep_log(
    log_id: uuid.UUID,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(SleepLog).where(SleepLog.id == log_id, SleepLog.user_id == user_id)
    )
    log = result.scalar_one_or_none()
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    await db.delete(log)
    await db.commit()
