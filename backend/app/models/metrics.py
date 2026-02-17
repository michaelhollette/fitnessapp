import uuid
from datetime import datetime, date
from sqlalchemy import Integer, Numeric, Text, DateTime, Date, ForeignKey, CheckConstraint, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class DailyMetric(Base):
    __tablename__ = "daily_metrics"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    metric_date: Mapped[date] = mapped_column(Date, nullable=False)

    weight_kg: Mapped[float | None] = mapped_column(Numeric(5, 1), nullable=True)
    energy_level: Mapped[int | None] = mapped_column(
        Integer,
        CheckConstraint("energy_level >= 1 AND energy_level <= 5"),
        nullable=True
    )
    stress_level: Mapped[int | None] = mapped_column(
        Integer,
        CheckConstraint("stress_level >= 1 AND stress_level <= 5"),
        nullable=True
    )
    soreness_level: Mapped[int | None] = mapped_column(
        Integer,
        CheckConstraint("soreness_level >= 1 AND soreness_level <= 5"),
        nullable=True
    )

    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (UniqueConstraint("user_id", "metric_date", name="uq_daily_metrics_user_date"),)

    user = relationship("User", back_populates="daily_metrics")
