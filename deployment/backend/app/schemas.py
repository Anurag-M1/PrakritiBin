"""Pydantic v2 schemas for request/response validation."""
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class PodBase(BaseModel):
    pod_code: str = Field(..., max_length=32, description="Unique pod code e.g. PB-DEL-001")
    site_name: str = Field(..., max_length=256)
    site_type: str = Field(..., pattern="^(school|market|residential|commercial|public|municipal)$")
    ward: str = Field(..., max_length=16)
    district: str = Field(..., max_length=64)
    capacity_kg_day: int = Field(..., gt=0, le=1000)
    operator_name: str | None = None
    operator_phone: str | None = None
    lat: float | None = None
    lng: float | None = None
    status: str = Field("active", pattern="^(active|idle|maintenance|decommissioned)$")


class PodCreate(PodBase):
    pass


class PodOut(PodBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    installed_date: datetime
    total_waste_kg: float
    total_larvae_kg: float
    total_frass_kg: float
    total_co2_avoided: float
    total_revenue_inr: float


class PilotBase(BaseModel):
    pilot_code: str = Field(..., max_length=32)
    name: str = Field(..., max_length=256)
    start_date: datetime
    end_date: datetime | None = None
    status: str = Field("planned", pattern="^(planned|active|completed|cancelled)$")
    budget_inr: int = Field(..., gt=0)
    ward_count: int = Field(..., gt=0)
    pod_count: int = Field(..., gt=0)
    notes: str | None = None


class PilotCreate(PilotBase):
    pass


class PilotOut(PilotBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    spent_inr: int
    created_at: datetime
    updated_at: datetime


class SimulationInput(BaseModel):
    pods: int = Field(100, gt=0, le=50000, description="Number of pods to simulate")
    days: int = Field(30, gt=0, le=3650, description="Time horizon in days")


class SimulationTimePoint(BaseModel):
    day: int
    waste_kg: float
    revenue_inr: float
    co2_avoided_kg: float


class SimulationResult(BaseModel):
    total_waste_kg: float
    total_larvae_kg: float
    total_frass_kg: float
    total_co2_avoided_kg: float
    co2_equivalent_cars_off_road: int
    larvae_revenue_inr: float
    frass_revenue_inr: float
    carbon_credit_revenue_inr: float
    total_revenue_inr: float
    govt_savings_inr: float
    capex_inr: int
    opex_inr: float
    net_benefit_inr: float
    roi_pct: float
    break_even_days: int
    time_series: list[SimulationTimePoint]


class Overview(BaseModel):
    total_pods: int
    active_pods: int
    total_waste_kg: float
    total_larvae_kg: float
    total_frass_kg: float
    total_co2_avoided_kg: float
    total_revenue_inr: float
    total_savings_inr: float
    co2_equivalent_cars_off_road: int
    by_site_type: dict[str, int]
    by_district: dict[str, int]


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user_role: str


class TenderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    tender_code: str
    title: str
    description: str
    pod_count: int
    value_inr: int
    status: str
    publish_date: datetime | None
    close_date: datetime | None
    awardee: str | None


class ReportOut(BaseModel):
    report_code: str
    period: str
    generated_at: str
    executive_summary: str
    metrics: dict
    by_site_type: dict
    daily_log_count: int
    top_pods_by_waste: list[dict]
    pilot_status: str
    next_steps: list[str]
