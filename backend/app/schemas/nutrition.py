import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class NutritionLogCreate(BaseModel):
    meal_type: Optional[str] = None
    description: str
    calories: Optional[int] = None
    protein_g: Optional[float] = None
    carbs_g: Optional[float] = None
    fat_g: Optional[float] = None
    notes: Optional[str] = None
    logged_at: Optional[datetime] = None


class NutritionLogResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    logged_at: datetime
    meal_type: Optional[str] = None
    description: str
    calories: Optional[int] = None
    protein_g: Optional[float] = None
    carbs_g: Optional[float] = None
    fat_g: Optional[float] = None
    notes: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
