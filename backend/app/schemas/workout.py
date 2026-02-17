import uuid
from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, model_validator


# ---------------------------------------------------------------------------
# Input schemas
# ---------------------------------------------------------------------------

class SetCreate(BaseModel):
    weight_kg: Optional[float] = None
    reps: Optional[int] = None
    rpe: Optional[float] = None
    notes: Optional[str] = None


class ExerciseCreate(BaseModel):
    exercise_name: str
    sets: List[SetCreate]


class CardioSessionCreate(BaseModel):
    activity_type: str
    duration_minutes: Optional[int] = None
    distance_km: Optional[float] = None
    avg_heart_rate: Optional[int] = None
    calories_burned: Optional[int] = None
    notes: Optional[str] = None


class WorkoutCreate(BaseModel):
    workout_date: date
    workout_type: str
    title: Optional[str] = None
    duration_minutes: Optional[int] = None
    notes: Optional[str] = None
    exercises: Optional[List[ExerciseCreate]] = None
    cardio_sessions: Optional[List[CardioSessionCreate]] = None


# ---------------------------------------------------------------------------
# Response schemas
# ---------------------------------------------------------------------------

class SetResponse(BaseModel):
    id: uuid.UUID
    workout_id: uuid.UUID
    set_number: int
    weight_kg: Optional[float] = None
    reps: Optional[int] = None
    rpe: Optional[float] = None
    notes: Optional[str] = None

    model_config = {"from_attributes": True}


class ExerciseResponse(BaseModel):
    exercise_name: str
    sets: List[SetResponse]


class CardioSessionResponse(BaseModel):
    id: uuid.UUID
    workout_id: uuid.UUID
    activity_type: str
    duration_minutes: Optional[int] = None
    distance_km: Optional[float] = None
    avg_heart_rate: Optional[int] = None
    calories_burned: Optional[int] = None
    notes: Optional[str] = None

    model_config = {"from_attributes": True}


class WorkoutResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    workout_date: date
    workout_type: str
    title: Optional[str] = None
    duration_minutes: Optional[int] = None
    notes: Optional[str] = None
    exercises: List[ExerciseResponse] = []
    cardio_sessions: List[CardioSessionResponse] = []
    created_at: datetime

    model_config = {"from_attributes": True}

    @model_validator(mode='before')
    @classmethod
    def group_sets_by_exercise(cls, data):
        # When FastAPI passes an ORM object, group the flat sets by exercise_name
        if hasattr(data, 'sets'):
            exercise_map: dict = {}
            exercise_order: list = []
            for ws in sorted(data.sets, key=lambda s: s.set_number):
                if ws.exercise_name not in exercise_map:
                    exercise_map[ws.exercise_name] = []
                    exercise_order.append(ws.exercise_name)
                exercise_map[ws.exercise_name].append(ws)
            return {
                'id': data.id,
                'user_id': data.user_id,
                'workout_date': data.workout_date,
                'workout_type': data.workout_type,
                'title': data.title,
                'duration_minutes': data.duration_minutes,
                'notes': data.notes,
                'created_at': data.created_at,
                'exercises': [
                    {'exercise_name': name, 'sets': exercise_map[name]}
                    for name in exercise_order
                ],
                'cardio_sessions': data.cardio_sessions,
            }
        return data
