from datetime import date, timedelta, datetime, timezone
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.nutrition import NutritionLog
from app.models.workout import Workout, WorkoutSet, CardioSession
from app.models.sleep import SleepLog
from app.models.metrics import DailyMetric


class ContextBuilder:
    def __init__(self, db: AsyncSession, user_id, lookback_days: int = 14):
        self.db = db
        self.user_id = user_id
        self.lookback_days = lookback_days
        self.start_date = date.today() - timedelta(days=lookback_days)

    async def build_context(self) -> str:
        user = await self._get_user()
        if not user:
            return "No user data available."

        sections = [
            self._format_profile(user),
            await self._format_nutrition(),
            await self._format_workouts(),
            await self._format_sleep(),
            await self._format_metrics(),
        ]

        return "\n\n".join(sections)

    def _format_profile(self, user: User) -> str:
        parts = [f"## User Profile"]
        if user.age:
            parts.append(f"- Age: {user.age}")
        if user.sex:
            parts.append(f"- Sex: {user.sex}")
        if user.height_cm:
            parts.append(f"- Height: {user.height_cm}cm")
        if user.weight_kg:
            parts.append(f"- Weight: {user.weight_kg}kg")
        if user.body_fat_percentage:
            parts.append(f"- Body fat: {user.body_fat_percentage}%")
        if user.muscle_mass_kg:
            parts.append(f"- Muscle mass: {user.muscle_mass_kg}kg")
        if user.experience_level:
            parts.append(f"- Experience level: {user.experience_level}")
        if user.activity_frequency:
            parts.append(f"- Activity frequency: {user.activity_frequency}")
        if user.goals:
            parts.append(f"- Goals: {user.goals}")
        return "\n".join(parts)

    async def _format_nutrition(self) -> str:
        since = datetime.now(timezone.utc) - timedelta(days=self.lookback_days)
        result = await self.db.execute(
            select(NutritionLog)
            .where(NutritionLog.user_id == self.user_id, NutritionLog.logged_at >= since)
            .order_by(NutritionLog.logged_at)
        )
        logs = result.scalars().all()

        if not logs:
            return f"## Nutrition (Last {self.lookback_days} Days)\nNo nutrition data logged yet."

        lines = [f"## Nutrition (Last {self.lookback_days} Days)"]
        for log in logs:
            date_str = log.logged_at.strftime("%a %d %b")
            macros = ""
            if log.calories:
                macros = f" ({log.calories}kcal"
                if log.protein_g:
                    macros += f", P:{log.protein_g}g"
                if log.carbs_g:
                    macros += f", C:{log.carbs_g}g"
                if log.fat_g:
                    macros += f", F:{log.fat_g}g"
                macros += ")"
            meal = f" [{log.meal_type}]" if log.meal_type else ""
            lines.append(f"- {date_str}{meal}: {log.description}{macros}")

        return "\n".join(lines)

    async def _format_workouts(self) -> str:
        result = await self.db.execute(
            select(Workout)
            .options(selectinload(Workout.sets), selectinload(Workout.cardio_sessions))
            .where(Workout.user_id == self.user_id, Workout.workout_date >= self.start_date)
            .order_by(Workout.workout_date)
        )
        workouts = result.scalars().all()

        if not workouts:
            return f"## Workouts (Last {self.lookback_days} Days)\nNo workouts logged yet."

        lines = [f"## Workouts (Last {self.lookback_days} Days)"]
        for workout in workouts:
            date_str = workout.workout_date.strftime("%a %d %b")
            title = workout.title or workout.workout_type
            duration = f" ({workout.duration_minutes}min)" if workout.duration_minutes else ""
            lines.append(f"\n### {date_str}: {title}{duration}")

            if workout.sets:
                exercises = {}
                for s in workout.sets:
                    if s.exercise_name not in exercises:
                        exercises[s.exercise_name] = []
                    set_str = f"{s.weight_kg}kg×{s.reps}" if s.weight_kg and s.reps else f"{s.reps} reps"
                    if s.rpe:
                        set_str += f" @RPE{s.rpe}"
                    exercises[s.exercise_name].append(set_str)

                for exercise, sets in exercises.items():
                    lines.append(f"- {exercise}: {', '.join(sets)}")

            if workout.cardio_sessions:
                for cardio in workout.cardio_sessions:
                    parts = [cardio.activity_type]
                    if cardio.duration_minutes:
                        parts.append(f"{cardio.duration_minutes}min")
                    if cardio.distance_km:
                        parts.append(f"{cardio.distance_km}km")
                    if cardio.avg_heart_rate:
                        parts.append(f"avg HR: {cardio.avg_heart_rate}bpm")
                    lines.append(f"- {', '.join(parts)}")

            if workout.notes:
                lines.append(f"  Notes: {workout.notes}")

        return "\n".join(lines)

    async def _format_sleep(self) -> str:
        result = await self.db.execute(
            select(SleepLog)
            .where(SleepLog.user_id == self.user_id, SleepLog.sleep_date >= self.start_date)
            .order_by(SleepLog.sleep_date)
        )
        logs = result.scalars().all()

        if not logs:
            return f"## Sleep (Last {self.lookback_days} Days)\nNo sleep data logged yet."

        lines = [f"## Sleep (Last {self.lookback_days} Days)"]
        for log in logs:
            date_str = log.sleep_date.strftime("%a %d %b")
            duration = f"{log.duration_hours}hrs" if log.duration_hours else "unknown duration"
            quality_str = ("★" * log.quality + "☆" * (5 - log.quality)) if log.quality else "not rated"
            parts = [f"{duration} ({quality_str})"]
            if log.bedtime and log.wake_time:
                parts.append(f"{log.bedtime.strftime('%H:%M')} - {log.wake_time.strftime('%H:%M')}")
            lines.append(f"- {date_str}: {', '.join(parts)}")

        return "\n".join(lines)

    async def _format_metrics(self) -> str:
        result = await self.db.execute(
            select(DailyMetric)
            .where(DailyMetric.user_id == self.user_id, DailyMetric.metric_date >= self.start_date)
            .order_by(DailyMetric.metric_date)
        )
        metrics = result.scalars().all()

        if not metrics:
            return f"## Daily Check-ins (Last {self.lookback_days} Days)\nNo check-ins logged yet."

        lines = [f"## Daily Check-ins (Last {self.lookback_days} Days)"]
        for m in metrics:
            date_str = m.metric_date.strftime("%a %d %b")
            parts = []
            if m.weight_kg:
                parts.append(f"Weight: {m.weight_kg}kg")
            if m.energy_level:
                parts.append(f"Energy: {m.energy_level}/5")
            if m.stress_level:
                parts.append(f"Stress: {m.stress_level}/5")
            if m.soreness_level:
                parts.append(f"Soreness: {m.soreness_level}/5")
            if m.notes:
                parts.append(f"Notes: {m.notes}")
            lines.append(f"- {date_str}: {', '.join(parts)}")

        return "\n".join(lines)

    async def _get_user(self):
        result = await self.db.execute(select(User).where(User.id == self.user_id))
        return result.scalar_one_or_none()
