"""
Seed script for Fitness AI MVP

Run this after registering a user to populate 14 days of realistic test data.

Usage:
    1. Register a user in the app and note your email
    2. Update USER_EMAIL below
    3. Run: docker compose exec backend python seed_data.py
    
    Or run locally with:
    pip install asyncpg sqlalchemy
    python seed_data.py
"""

import asyncio
import os
from datetime import date, datetime, time, timedelta
from decimal import Decimal
import random

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select

# ============================================================================
# CONFIGURATION - Update this with your registered user's email
# ============================================================================
USER_EMAIL = "example@gmail.com"
# ============================================================================

DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql+asyncpg://fitness_user:fitness_pass@localhost:5432/fitness_ai"
)

# We'll import models after setting up the path
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.models.user import User
from app.models.nutrition import NutritionLog
from app.models.workout import Workout, WorkoutSet, CardioSession
from app.models.sleep import SleepLog
from app.models.metrics import DailyMetric


async def seed_data():
    engine = create_async_engine(DATABASE_URL)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        # Find the user
        result = await session.execute(select(User).where(User.email == USER_EMAIL))
        user = result.scalar_one_or_none()
        
        if not user:
            print(f"❌ User with email '{USER_EMAIL}' not found.")
            print("   Please register a user first, then update USER_EMAIL in this script.")
            return
        
        print(f"✓ Found user: {user.email} (ID: {user.id})")
        
        # Update user profile if not set
        if not user.age:
            user.age = 28
            user.height_cm = Decimal("178.0")
            user.sex = "male"
            user.weight_kg = Decimal("82.5")
            user.body_fat_percentage = Decimal("18.0")
            user.muscle_mass_kg = Decimal("35.0")
            user.experience_level = "intermediate"
            user.activity_frequency = "4-5 times per week"
            user.goals = {
                "primary": "Lose 2% body fat while maintaining muscle mass",
                "timeline": "8 weeks",
                "target_weight": "80kg",
                "target_body_fat": "16%",
                "secondary_goals": [
                    "Increase bench press to 100kg",
                    "Improve sleep quality",
                    "Run 5K under 25 minutes"
                ]
            }
            await session.commit()
            print("✓ Updated user profile with sample data")
        
        # Guard against re-running on already-seeded data
        existing = await session.execute(
            select(NutritionLog).where(NutritionLog.user_id == user.id).limit(1)
        )
        if existing.scalar_one_or_none():
            print("⚠ Seed data already exists for this user. Delete existing records first to re-seed.")
            return

        today = date.today()

        # ====================================================================
        # NUTRITION LOGS - 14 days of meals
        # ====================================================================
        print("Adding nutrition logs...")
        
        meal_templates = {
            "breakfast": [
                ("3 eggs scrambled, 2 slices wholemeal toast, avocado", 450, 28, 30, 24),
                ("Greek yogurt 200g with mixed berries and honey", 280, 20, 35, 6),
                ("Oatmeal with banana, peanut butter, protein powder", 520, 35, 55, 16),
                ("2 egg omelette with spinach, feta, tomatoes", 380, 24, 8, 28),
                ("Protein smoothie: banana, oats, whey, almond milk", 420, 32, 48, 10),
            ],
            "lunch": [
                ("Chicken breast 200g, brown rice 150g, broccoli", 550, 48, 52, 10),
                ("Tuna salad with mixed greens, olive oil dressing", 420, 38, 12, 24),
                ("Turkey sandwich on wholemeal, side salad", 480, 35, 42, 18),
                ("Salmon fillet 180g with quinoa and asparagus", 580, 42, 38, 26),
                ("Beef stir fry with vegetables and noodles", 620, 40, 55, 22),
            ],
            "dinner": [
                ("Grilled salmon 200g, sweet potato, green beans", 580, 44, 42, 22),
                ("Lean beef mince bolognese with wholemeal pasta", 650, 45, 62, 20),
                ("Chicken thighs with roasted vegetables", 520, 42, 25, 28),
                ("Cod fillet with chips (oven baked) and peas", 550, 38, 55, 18),
                ("Lamb chops with couscous and mediterranean salad", 620, 40, 48, 28),
            ],
            "snack": [
                ("Protein bar", 220, 20, 22, 8),
                ("Apple with almond butter", 180, 4, 20, 10),
                ("Cottage cheese 150g with pineapple", 160, 18, 14, 3),
                ("Mixed nuts 40g", 240, 6, 8, 22),
                ("Rice cakes with hummus", 150, 5, 22, 5),
            ],
        }
        
        for days_ago in range(14):
            log_date = today - timedelta(days=days_ago)
            
            # Breakfast
            meal = random.choice(meal_templates["breakfast"])
            session.add(NutritionLog(
                user_id=user.id,
                logged_at=datetime.combine(log_date, time(8, 30)),
                meal_type="breakfast",
                description=meal[0],
                calories=meal[1],
                protein_g=Decimal(str(meal[2])),
                carbs_g=Decimal(str(meal[3])),
                fat_g=Decimal(str(meal[4])),
            ))
            
            # Lunch
            meal = random.choice(meal_templates["lunch"])
            session.add(NutritionLog(
                user_id=user.id,
                logged_at=datetime.combine(log_date, time(13, 0)),
                meal_type="lunch",
                description=meal[0],
                calories=meal[1],
                protein_g=Decimal(str(meal[2])),
                carbs_g=Decimal(str(meal[3])),
                fat_g=Decimal(str(meal[4])),
            ))
            
            # Dinner
            meal = random.choice(meal_templates["dinner"])
            session.add(NutritionLog(
                user_id=user.id,
                logged_at=datetime.combine(log_date, time(19, 0)),
                meal_type="dinner",
                description=meal[0],
                calories=meal[1],
                protein_g=Decimal(str(meal[2])),
                carbs_g=Decimal(str(meal[3])),
                fat_g=Decimal(str(meal[4])),
            ))
            
            # Snack (70% of days)
            if random.random() > 0.3:
                meal = random.choice(meal_templates["snack"])
                session.add(NutritionLog(
                    user_id=user.id,
                    logged_at=datetime.combine(log_date, time(16, 0)),
                    meal_type="snack",
                    description=meal[0],
                    calories=meal[1],
                    protein_g=Decimal(str(meal[2])),
                    carbs_g=Decimal(str(meal[3])),
                    fat_g=Decimal(str(meal[4])),
                ))
        
        await session.commit()
        print("✓ Added 14 days of nutrition logs")
        
        # ====================================================================
        # WORKOUTS - Push/Pull/Legs split + cardio
        # ====================================================================
        print("Adding workouts...")
        
        workout_templates = {
            "Push Day": [
                ("Bench Press", [(80, 8), (85, 6), (85, 6), (80, 8)]),
                ("Overhead Press", [(50, 8), (52.5, 7), (50, 8)]),
                ("Incline Dumbbell Press", [(30, 10), (32.5, 8), (30, 10)]),
                ("Lateral Raises", [(10, 12), (10, 12), (10, 12)]),
                ("Tricep Pushdowns", [(25, 12), (27.5, 10), (25, 12)]),
            ],
            "Pull Day": [
                ("Deadlift", [(120, 5), (130, 4), (120, 5)]),
                ("Barbell Rows", [(70, 8), (75, 6), (70, 8)]),
                ("Lat Pulldown", [(60, 10), (65, 8), (60, 10)]),
                ("Face Pulls", [(20, 15), (20, 15), (20, 15)]),
                ("Barbell Curls", [(30, 10), (32.5, 8), (30, 10)]),
            ],
            "Leg Day": [
                ("Squat", [(100, 6), (110, 5), (100, 6), (90, 8)]),
                ("Romanian Deadlift", [(80, 10), (85, 8), (80, 10)]),
                ("Leg Press", [(180, 12), (200, 10), (180, 12)]),
                ("Leg Curls", [(40, 12), (45, 10), (40, 12)]),
                ("Calf Raises", [(60, 15), (60, 15), (60, 15)]),
            ],
        }
        
        # Schedule: Push, Pull, Legs, Rest, Push, Cardio, Rest (repeating)
        schedule = ["Push Day", "Pull Day", "Leg Day", None, "Push Day", "Cardio", None]
        
        for days_ago in range(14):
            workout_date = today - timedelta(days=days_ago)
            day_type = schedule[days_ago % 7]
            
            if day_type is None:
                continue  # Rest day
            
            if day_type == "Cardio":
                # Cardio session
                workout = Workout(
                    user_id=user.id,
                    workout_date=workout_date,
                    workout_type="cardio",
                    title="Morning Run",
                    duration_minutes=random.randint(25, 40),
                )
                session.add(workout)
                await session.flush()
                
                distance = round(random.uniform(4.0, 6.5), 2)
                session.add(CardioSession(
                    workout_id=workout.id,
                    activity_type="running",
                    duration_minutes=workout.duration_minutes,
                    distance_km=Decimal(str(distance)),
                    avg_heart_rate=random.randint(145, 165),
                    calories_burned=int(distance * 75),
                ))
            else:
                # Resistance session
                workout = Workout(
                    user_id=user.id,
                    workout_date=workout_date,
                    workout_type="resistance",
                    title=day_type,
                    duration_minutes=random.randint(55, 75),
                )
                session.add(workout)
                await session.flush()
                
                exercises = workout_templates[day_type]
                for exercise_name, sets in exercises:
                    for set_num, (weight, reps) in enumerate(sets, 1):
                        # Add slight variation to make data realistic
                        actual_reps = reps + random.randint(-1, 1)
                        actual_reps = max(1, actual_reps)
                        
                        session.add(WorkoutSet(
                            workout_id=workout.id,
                            exercise_name=exercise_name,
                            set_number=set_num,
                            weight_kg=Decimal(str(weight)),
                            reps=actual_reps,
                            rpe=Decimal(str(random.randint(7, 9))),
                        ))
        
        await session.commit()
        print("✓ Added 14 days of workouts")
        
        # ====================================================================
        # SLEEP LOGS
        # ====================================================================
        print("Adding sleep logs...")
        
        for days_ago in range(14):
            sleep_date = today - timedelta(days=days_ago)
            
            # Vary sleep times
            bedtime_hour = random.randint(22, 23)
            bedtime_min = random.choice([0, 15, 30, 45])
            wake_hour = random.randint(6, 7)
            wake_min = random.choice([0, 15, 30, 45])
            
            duration = (wake_hour + wake_min/60) - (bedtime_hour - 24 + bedtime_min/60)
            if duration < 0:
                duration += 24
            
            # Quality correlates somewhat with duration
            base_quality = 3 if duration < 7 else 4 if duration < 8 else 5
            quality = max(1, min(5, base_quality + random.randint(-1, 1)))
            
            session.add(SleepLog(
                user_id=user.id,
                sleep_date=sleep_date,
                bedtime=time(bedtime_hour, bedtime_min),
                wake_time=time(wake_hour, wake_min),
                duration_hours=Decimal(str(round(duration, 2))),
                quality=quality,
                deep_sleep_minutes=random.randint(45, 90),
                rem_sleep_minutes=random.randint(60, 120),
                awakenings=random.randint(0, 3),
            ))
        
        await session.commit()
        print("✓ Added 14 days of sleep logs")
        
        # ====================================================================
        # DAILY METRICS
        # ====================================================================
        print("Adding daily metrics...")
        
        base_weight = 82.5
        for days_ago in range(14):
            metric_date = today - timedelta(days=days_ago)
            
            # Slight weight fluctuation
            weight = base_weight + random.uniform(-0.8, 0.8)
            
            session.add(DailyMetric(
                user_id=user.id,
                metric_date=metric_date,
                weight_kg=Decimal(str(round(weight, 1))),
                energy_level=random.randint(2, 5),
                stress_level=random.randint(1, 4),
                soreness_level=random.randint(1, 4),
                notes=random.choice([
                    None,
                    "Felt good today",
                    "Bit tired from yesterday",
                    "Great energy",
                    "Legs still sore from squats",
                    None,
                    None,
                ]),
            ))
        
        await session.commit()
        print("✓ Added 14 days of daily metrics")
        
        print("\n" + "="*60)
        print("✅ Seed data complete!")
        print("="*60)
        print(f"""
Your test user now has:
- Complete profile with goals
- 14 days of meals (breakfast, lunch, dinner, snacks)
- 14 days of workouts (Push/Pull/Legs split + cardio)
- 14 days of sleep logs
- 14 days of daily check-ins

Try asking the AI coach things like:
- "How much protein am I averaging per day?"
- "Am I making progress on bench press?"
- "How has my sleep been this week?"
- "What should I focus on to hit my goals?"
- "Which muscle groups need more attention?"
        """)


if __name__ == "__main__":
    asyncio.run(seed_data())