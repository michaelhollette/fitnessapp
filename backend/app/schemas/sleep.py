import uuid
from datetime import datetime, date, time
from typing import Optional
from pydantic import BaseModel


class SleepLogCreate(BaseModel):
    sleep_date: date
    bedtime: Optional[time] = None
    wake_time: Optional[time] = None
    duration_hours: Optional[float] = None
    quality: Optional[int] = None
    deep_sleep_minutes: Optional[int] = None
    rem_sleep_minutes: Optional[int] = None
    awakenings: Optional[int] = None
    notes: Optional[str] = None


class SleepLogResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    sleep_date: date
    bedtime: Optional[time] = None
    wake_time: Optional[time] = None
    duration_hours: Optional[float] = None
    quality: Optional[int] = None
    deep_sleep_minutes: Optional[int] = None
    rem_sleep_minutes: Optional[int] = None
    awakenings: Optional[int] = None
    notes: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
