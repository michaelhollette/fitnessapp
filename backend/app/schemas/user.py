import uuid
from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfileUpdate(BaseModel):
    age: Optional[int] = None
    height_cm: Optional[float] = None
    sex: Optional[str] = None
    weight_kg: Optional[float] = None
    body_fat_percentage: Optional[float] = None
    muscle_mass_kg: Optional[float] = None
    experience_level: Optional[str] = None
    activity_frequency: Optional[str] = None


class GoalsUpdate(BaseModel):
    goals: Optional[dict[str, Any]] = None


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    age: Optional[int] = None
    height_cm: Optional[float] = None
    sex: Optional[str] = None
    weight_kg: Optional[float] = None
    body_fat_percentage: Optional[float] = None
    muscle_mass_kg: Optional[float] = None
    experience_level: Optional[str] = None
    activity_frequency: Optional[str] = None
    goals: Optional[dict[str, Any]] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str
