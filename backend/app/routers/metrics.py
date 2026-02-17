import uuid
from datetime import date, timedelta
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.dialects.postgresql import insert

from app.database import get_db
from app.models.metrics import DailyMetric
from app.routers.users import get_current_user_id
from app.schemas.metrics import DailyMetricCreate, DailyMetricResponse

router = APIRouter(prefix="/metrics", tags=["metrics"])


@router.post("", response_model=DailyMetricResponse)
async def create_or_update_metric(
    metric_data: DailyMetricCreate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(DailyMetric).where(
            DailyMetric.user_id == user_id,
            DailyMetric.metric_date == metric_data.metric_date,
        )
    )
    existing = result.scalar_one_or_none()

    if existing:
        for field, value in metric_data.model_dump(exclude_none=True).items():
            setattr(existing, field, value)
        await db.commit()
        await db.refresh(existing)
        return existing
    else:
        metric = DailyMetric(user_id=user_id, **metric_data.model_dump(exclude_none=True))
        db.add(metric)
        await db.commit()
        await db.refresh(metric)
        return metric


@router.get("", response_model=List[DailyMetricResponse])
async def get_metrics(
    days: int = 14,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    since = date.today() - timedelta(days=days)
    result = await db.execute(
        select(DailyMetric)
        .where(DailyMetric.user_id == user_id, DailyMetric.metric_date >= since)
        .order_by(desc(DailyMetric.metric_date))
    )
    return result.scalars().all()
