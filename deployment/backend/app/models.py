"""SQLAlchemy 2.0 async models — mirrors the Prisma schema."""
from datetime import datetime
from sqlalchemy import (String, Integer, Float, DateTime, Text, ForeignKey, Index, Boolean)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy.sql import func


class Base(DeclarativeBase):
    pass


class Pod(Base):
    __tablename__ = "pods"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    pod_code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    site_name: Mapped[str] = mapped_column(String(256))
    site_type: Mapped[str] = mapped_column(String(32), index=True)
    ward: Mapped[str] = mapped_column(String(16), index=True)
    district: Mapped[str] = mapped_column(String(64))
    capacity_kg_day: Mapped[int] = mapped_column(Integer)
    installed_date: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    status: Mapped[str] = mapped_column(String(16), default="active", index=True)
    operator_name: Mapped[str | None] = mapped_column(String(128), nullable=True)
    operator_phone: Mapped[str | None] = mapped_column(String(16), nullable=True)
    lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    lng: Mapped[float | None] = mapped_column(Float, nullable=True)
    total_waste_kg: Mapped[float] = mapped_column(Float, default=0.0)
    total_larvae_kg: Mapped[float] = mapped_column(Float, default=0.0)
    total_frass_kg: Mapped[float] = mapped_column(Float, default=0.0)
    total_co2_avoided: Mapped[float] = mapped_column(Float, default=0.0)
    total_revenue_inr: Mapped[float] = mapped_column(Float, default=0.0)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())
    daily_logs: Mapped[list["DailyLog"]] = relationship(back_populates="pod", cascade="all, delete-orphan")


class DailyLog(Base):
    __tablename__ = "daily_logs"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    pod_id: Mapped[str] = mapped_column(ForeignKey("pods.id", ondelete="CASCADE"), index=True)
    date: Mapped[datetime] = mapped_column(DateTime, index=True)
    waste_input_kg: Mapped[float] = mapped_column(Float)
    larvae_harvested_kg: Mapped[float] = mapped_column(Float)
    frass_collected_kg: Mapped[float] = mapped_column(Float)
    revenue_inr: Mapped[float] = mapped_column(Float)
    co2_avoided_kg: Mapped[float] = mapped_column(Float)
    operator_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    pod: Mapped[Pod] = relationship(back_populates="daily_logs")
    __table_args__ = (Index("ix_daily_logs_pod_date", "pod_id", "date"),)


class Pilot(Base):
    __tablename__ = "pilots"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    pilot_code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(256))
    start_date: Mapped[datetime] = mapped_column(DateTime)
    end_date: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    status: Mapped[str] = mapped_column(String(16), default="planned")
    budget_inr: Mapped[int] = mapped_column(Integer)
    spent_inr: Mapped[int] = mapped_column(Integer, default=0)
    ward_count: Mapped[int] = mapped_column(Integer)
    pod_count: Mapped[int] = mapped_column(Integer)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class Tender(Base):
    __tablename__ = "tenders"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    tender_code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(512))
    description: Mapped[str] = mapped_column(Text)
    pod_count: Mapped[int] = mapped_column(Integer)
    value_inr: Mapped[int] = mapped_column(Integer)
    status: Mapped[str] = mapped_column(String(16), default="draft")
    publish_date: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    close_date: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    awardee: Mapped[str | None] = mapped_column(String(256), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    email: Mapped[str] = mapped_column(String(256), unique=True, index=True)
    name: Mapped[str | None] = mapped_column(String(128), nullable=True)
    role: Mapped[str] = mapped_column(String(16), default="officer")
    hashed_password: Mapped[str] = mapped_column(String(256))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())


class ImpactReport(Base):
    __tablename__ = "impact_reports"
    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    report_code: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    period: Mapped[str] = mapped_column(String(32))
    total_pods: Mapped[int] = mapped_column(Integer)
    total_waste_kg: Mapped[float] = mapped_column(Float)
    total_larvae_kg: Mapped[float] = mapped_column(Float)
    total_frass_kg: Mapped[float] = mapped_column(Float)
    total_co2_avoided: Mapped[float] = mapped_column(Float)
    total_revenue_inr: Mapped[float] = mapped_column(Float)
    total_savings_inr: Mapped[float] = mapped_column(Float)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    generated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
