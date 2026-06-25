"""FastAPI application entry point."""
import uuid
from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from jose import jwt, JWTError
from passlib.context import CryptContext

from app.config import settings
from app.database import get_db
from app.models import Pod, DailyLog, Pilot, Tender, User
from app.schemas import (
    PodCreate, PodOut, PilotCreate, PilotOut, TenderOut,
    SimulationResult, SimulationTimePoint,
    Overview, TokenResponse, ReportOut
)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Government of NCT of Delhi - PrakritiBin Portal API",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)


def create_access_token(sub: str, role: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.JWT_EXPIRE_MINUTES)
    payload = {"sub": sub, "role": role, "exp": expire}
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


async def get_current_user(
    token: Annotated[str | None, Depends(oauth2_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User | None:
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        email = payload.get("sub")
        if not email:
            return None
    except JWTError:
        return None
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


@app.get("/api/health", tags=["meta"])
async def health():
    return {"ok": True, "service": settings.APP_NAME, "version": settings.APP_VERSION, "env": settings.ENV}


@app.get("/api/overview", response_model=Overview, tags=["dashboard"])
async def get_overview(db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(Pod))
    pods = result.scalars().all()
    if not pods:
        return Overview(
            total_pods=0, active_pods=0, total_waste_kg=0, total_larvae_kg=0,
            total_frass_kg=0, total_co2_avoided_kg=0, total_revenue_inr=0,
            total_savings_inr=0, co2_equivalent_cars_off_road=0,
            by_site_type={}, by_district={}
        )
    total_waste = sum(p.total_waste_kg for p in pods)
    by_site_type: dict[str, int] = {}
    by_district: dict[str, int] = {}
    for p in pods:
        by_site_type[p.site_type] = by_site_type.get(p.site_type, 0) + 1
        by_district[p.district] = by_district.get(p.district, 0) + 1
    return Overview(
        total_pods=len(pods),
        active_pods=sum(1 for p in pods if p.status == "active"),
        total_waste_kg=total_waste,
        total_larvae_kg=sum(p.total_larvae_kg for p in pods),
        total_frass_kg=sum(p.total_frass_kg for p in pods),
        total_co2_avoided_kg=sum(p.total_co2_avoided for p in pods),
        total_revenue_inr=sum(p.total_revenue_inr for p in pods),
        total_savings_inr=total_waste * settings.LANDFILL_COST_INR,
        co2_equivalent_cars_off_road=round(sum(p.total_co2_avoided for p in pods) / settings.CO2_PER_CAR_PER_YEAR_KG),
        by_site_type=by_site_type,
        by_district=by_district,
    )


@app.get("/api/pods", response_model=list[PodOut], tags=["pods"])
async def list_pods(
    db: Annotated[AsyncSession, Depends(get_db)],
    site_type: str | None = Query(None, pattern="^(school|market|residential|commercial|public|municipal)$"),
    status_filter: str | None = Query(None, alias="status", pattern="^(active|idle|maintenance|decommissioned)$"),
):
    stmt = select(Pod).order_by(Pod.pod_code)
    if site_type:
        stmt = stmt.where(Pod.site_type == site_type)
    if status_filter:
        stmt = stmt.where(Pod.status == status_filter)
    result = await db.execute(stmt)
    return result.scalars().all()


@app.post("/api/pods", response_model=PodOut, status_code=201, tags=["pods"])
async def create_pod(payload: PodCreate, db: Annotated[AsyncSession, Depends(get_db)]):
    existing = await db.execute(select(Pod).where(Pod.pod_code == payload.pod_code))
    if existing.scalar_one_or_none():
        raise HTTPException(409, detail=f"Pod {payload.pod_code} already exists")
    pod = Pod(id=uuid.uuid4().hex, **payload.model_dump())
    db.add(pod)
    await db.flush()
    return pod


@app.get("/api/pilots", response_model=list[PilotOut], tags=["pilots"])
async def list_pilots(db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(Pilot).order_by(Pilot.created_at.desc()))
    return result.scalars().all()


@app.post("/api/pilots", response_model=PilotOut, status_code=201, tags=["pilots"])
async def create_pilot(payload: PilotCreate, db: Annotated[AsyncSession, Depends(get_db)]):
    existing = await db.execute(select(Pilot).where(Pilot.pilot_code == payload.pilot_code))
    if existing.scalar_one_or_none():
        raise HTTPException(409, detail=f"Pilot {payload.pilot_code} already exists")
    pilot = Pilot(id=uuid.uuid4().hex, **payload.model_dump())
    db.add(pilot)
    await db.flush()
    return pilot


@app.get("/api/tenders", response_model=list[TenderOut], tags=["tenders"])
async def list_tenders(db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(Tender).order_by(Tender.created_at.desc()))
    return result.scalars().all()


@app.get("/api/simulate", response_model=SimulationResult, tags=["simulation"])
async def simulate(pods: int = Query(100, gt=0, le=50000), days: int = Query(30, gt=0, le=3650)):
    s = settings
    total_waste = pods * s.WASTE_PER_POD_PER_DAY_KG * days
    total_larvae = total_waste * s.LARVAE_RATIO
    total_frass = total_waste * s.FRASS_RATIO
    total_co2 = total_waste * s.CO2_PER_KG
    larvae_rev = total_larvae * s.LARVAE_PRICE_INR
    frass_rev = total_frass * s.FRASS_PRICE_INR
    carbon_rev = total_co2 * s.CARBON_CREDIT_INR
    total_rev = larvae_rev + frass_rev + carbon_rev
    savings = total_waste * s.LANDFILL_COST_INR
    capex = pods * s.POD_CAPEX_INR
    opex = pods * s.POD_ANNUAL_OPEX_INR * (days / 365)
    net = total_rev + savings - capex - opex
    roi = (net / capex) * 100 if capex else 0
    break_even = capex / ((total_rev + savings) / days) if (total_rev + savings) else 0

    time_series: list[SimulationTimePoint] = []
    if days <= 30:
        for d in range(1, days + 1):
            time_series.append(SimulationTimePoint(
                day=d, waste_kg=pods * s.WASTE_PER_POD_PER_DAY_KG * d,
                revenue_inr=pods * s.WASTE_PER_POD_PER_DAY_KG * d * (s.LARVAE_RATIO * s.LARVAE_PRICE_INR + s.FRASS_RATIO * s.FRASS_PRICE_INR),
                co2_avoided_kg=pods * s.WASTE_PER_POD_PER_DAY_KG * d * s.CO2_PER_KG,
            ))
    else:
        step = max(1, days // 30)
        for d in range(step, days + 1, step):
            time_series.append(SimulationTimePoint(
                day=d, waste_kg=pods * s.WASTE_PER_POD_PER_DAY_KG * d,
                revenue_inr=pods * s.WASTE_PER_POD_PER_DAY_KG * d * (s.LARVAE_RATIO * s.LARVAE_PRICE_INR + s.FRASS_RATIO * s.FRASS_PRICE_INR),
                co2_avoided_kg=pods * s.WASTE_PER_POD_PER_DAY_KG * d * s.CO2_PER_KG,
            ))
    return SimulationResult(
        total_waste_kg=total_waste, total_larvae_kg=total_larvae, total_frass_kg=total_frass,
        total_co2_avoided_kg=total_co2, co2_equivalent_cars_off_road=round(total_co2 / s.CO2_PER_CAR_PER_YEAR_KG),
        larvae_revenue_inr=larvae_rev, frass_revenue_inr=frass_rev, carbon_credit_revenue_inr=carbon_rev,
        total_revenue_inr=total_rev, govt_savings_inr=savings, capex_inr=capex, opex_inr=opex,
        net_benefit_inr=net, roi_pct=round(roi, 1), break_even_days=round(break_even),
        time_series=time_series,
    )


@app.get("/api/report", response_model=ReportOut, tags=["reports"])
async def generate_report(db: Annotated[AsyncSession, Depends(get_db)], period: str | None = Query(None)):
    if not period:
        period = f"{datetime.now().year}-Q{(datetime.now().month - 1) // 3 + 1}"
    pods_result = await db.execute(select(Pod))
    pods = pods_result.scalars().all()
    cutoff = datetime.now() - timedelta(days=90)
    logs_result = await db.execute(select(DailyLog).where(DailyLog.date >= cutoff))
    daily_logs = logs_result.scalars().all()
    total_waste = sum(p.total_waste_kg for p in pods)
    total_larvae = sum(p.total_larvae_kg for p in pods)
    total_frass = sum(p.total_frass_kg for p in pods)
    total_co2 = sum(p.total_co2_avoided for p in pods)
    total_rev = sum(p.total_revenue_inr for p in pods)
    total_savings = total_waste * settings.LANDFILL_COST_INR
    by_site_type: dict[str, dict] = {}
    for p in pods:
        key = p.site_type
        if key not in by_site_type:
            by_site_type[key] = {"pods": 0, "waste_kg": 0.0, "revenue_inr": 0.0}
        by_site_type[key]["pods"] += 1
        by_site_type[key]["waste_kg"] += p.total_waste_kg
        by_site_type[key]["revenue_inr"] += p.total_revenue_inr
    top_pods = sorted(pods, key=lambda p: p.total_waste_kg, reverse=True)[:5]
    top_pods_out = [{"pod_code": p.pod_code, "site": p.site_name, "waste_kg": p.total_waste_kg, "revenue_inr": p.total_revenue_inr} for p in top_pods]
    return ReportOut(
        report_code=f"RPT-{period}-{datetime.now().strftime('%H%M%S')}",
        period=period, generated_at=datetime.now().isoformat(),
        executive_summary=f"This report covers {len(pods)} PrakritiBin pods operational across Delhi NCR during {period}. Cumulatively, {total_waste:,.0f} kg of food waste was diverted from landfill, generating Rs {total_rev:,.0f} in revenue (larvae + frass) and saving the Government approximately Rs {total_savings:,.0f} in landfill costs. {total_co2:,.0f} kg of CO2-equivalent emissions were avoided.",
        metrics={
            "total_pods": len(pods), "total_waste_kg": total_waste, "total_larvae_kg": total_larvae,
            "total_frass_kg": total_frass, "total_co2_avoided_kg": total_co2, "total_revenue_inr": total_rev,
            "total_savings_inr": total_savings, "co2_equivalent_cars_off_road": round(total_co2 / settings.CO2_PER_CAR_PER_YEAR_KG),
        },
        by_site_type=by_site_type, daily_log_count=len(daily_logs), top_pods_by_waste=top_pods_out,
        pilot_status="3-Ward Validation Pilot in progress. 8-month payback validated. Ready for scale-up.",
        next_steps=[
            "Approve Rs 77 Cr scale-up budget for city-wide 11,000-pod deployment",
            "Issue site-identification circulars to MCD, NDMC, DPCC, Education Dept",
            "File Indian Patent Office process patent within 60 days",
            "Tender 250-pod lot by October 2026",
        ],
    )


@app.post("/api/auth/login", response_model=TokenResponse, tags=["auth"])
async def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(User).where(User.email == form.username))
    user = result.scalar_one_or_none()
    if not user or not pwd_ctx.verify(form.password, user.hashed_password):
        raise HTTPException(401, detail="Invalid credentials", headers={"WWW-Authenticate": "Bearer"})
    if not user.is_active:
        raise HTTPException(403, detail="Account inactive")
    token = create_access_token(user.email, user.role)
    return TokenResponse(access_token=token, expires_in=settings.JWT_EXPIRE_MINUTES * 60, user_role=user.role)


@app.get("/api/auth/me", tags=["auth"])
async def me(user: Annotated[User | None, Depends(get_current_user)]):
    if not user:
        raise HTTPException(401, detail="Not authenticated")
    return {"id": user.id, "email": user.email, "name": user.name, "role": user.role}


@app.get("/", tags=["meta"])
async def root():
    return {"name": settings.APP_NAME, "version": settings.APP_VERSION, "docs": "/api/docs", "health": "/api/health"}
