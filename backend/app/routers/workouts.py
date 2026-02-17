import uuid
from datetime import date, timedelta
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, desc
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.workout import Workout, WorkoutSet, CardioSession
from app.routers.users import get_current_user_id
from app.schemas.workout import WorkoutCreate, WorkoutResponse

router = APIRouter(prefix="/workouts", tags=["workouts"])


@router.post("", response_model=WorkoutResponse)
async def create_workout(
    workout_data: WorkoutCreate,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    exercises = workout_data.exercises or []
    cardio = workout_data.cardio_sessions or []
    workout_dict = workout_data.model_dump(exclude={"exercises", "cardio_sessions"})

    workout = Workout(user_id=user_id, **workout_dict)
    db.add(workout)
    await db.flush()

    for exercise in exercises:
        for set_number, set_data in enumerate(exercise.sets, 1):
            db.add(WorkoutSet(
                workout_id=workout.id,
                exercise_name=exercise.exercise_name,
                set_number=set_number,
                **set_data.model_dump(),
            ))

    for cardio_data in cardio:
        cs = CardioSession(workout_id=workout.id, **cardio_data.model_dump())
        db.add(cs)

    await db.commit()

    result = await db.execute(
        select(Workout)
        .options(selectinload(Workout.sets), selectinload(Workout.cardio_sessions))
        .where(Workout.id == workout.id)
    )
    return result.scalar_one()


@router.get("", response_model=List[WorkoutResponse])
async def get_workouts(
    days: int = 14,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    since = date.today() - timedelta(days=days)
    result = await db.execute(
        select(Workout)
        .options(selectinload(Workout.sets), selectinload(Workout.cardio_sessions))
        .where(Workout.user_id == user_id, Workout.workout_date >= since)
        .order_by(desc(Workout.workout_date))
    )
    return result.scalars().all()


@router.get("/{workout_id}", response_model=WorkoutResponse)
async def get_workout(
    workout_id: uuid.UUID,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Workout)
        .options(selectinload(Workout.sets), selectinload(Workout.cardio_sessions))
        .where(Workout.id == workout_id, Workout.user_id == user_id)
    )
    workout = result.scalar_one_or_none()
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    return workout


@router.delete("/{workout_id}", status_code=204)
async def delete_workout(
    workout_id: uuid.UUID,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Workout).where(Workout.id == workout_id, Workout.user_id == user_id)
    )
    workout = result.scalar_one_or_none()
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    await db.delete(workout)
    await db.commit()
