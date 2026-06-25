"""
PrakritiBin Portal — FastAPI Backend (Reference Implementation)
Government of NCT of Delhi · Waste Management Innovation Challenge 2026

Production-grade FastAPI service mirroring the Next.js API routes.
Uses PostgreSQL via SQLAlchemy + Pydantic v2 + async support.

Run locally:
    uvicorn app.main:app --reload --port 8000

Run in Docker:
    See ../docker/docker-compose.yml
"""
__version__ = "1.0.0"
