import uuid
from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel


class DailyMetricCreate(BaseModel):
    metric_date: date
    weight_kg: Optional[float] = None
    energy_level: Optional[int] = None
    stress_level: Optional[int] = None
    soreness_level: Optional[int] = None
    notes: Optional[str] = None


class DailyMetricResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    metric_date: date
    weight_kg: Optional[float] = None
    energy_level: Optional[int] = None
    stress_level: Optional[int] = None
    soreness_level: Optional[int] = None
    notes: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
