import uuid
from datetime import datetime
from sqlalchemy import String, Integer, Numeric, DateTime, func
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    height_cm: Mapped[float | None] = mapped_column(Numeric(5, 1), nullable=True)
    sex: Mapped[str | None] = mapped_column(String(20), nullable=True)

    weight_kg: Mapped[float | None] = mapped_column(Numeric(5, 1), nullable=True)
    body_fat_percentage: Mapped[float | None] = mapped_column(Numeric(4, 1), nullable=True)
    muscle_mass_kg: Mapped[float | None] = mapped_column(Numeric(5, 1), nullable=True)

    experience_level: Mapped[str | None] = mapped_column(String(50), nullable=True)
    activity_frequency: Mapped[str | None] = mapped_column(String(100), nullable=True)
    goals: Mapped[dict | None] = mapped_column(JSONB, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    nutrition_logs = relationship("NutritionLog", back_populates="user", cascade="all, delete-orphan")
    workouts = relationship("Workout", back_populates="user", cascade="all, delete-orphan")
    sleep_logs = relationship("SleepLog", back_populates="user", cascade="all, delete-orphan")
    daily_metrics = relationship("DailyMetric", back_populates="user", cascade="all, delete-orphan")
