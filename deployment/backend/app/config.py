"""Application configuration loaded from environment variables."""
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "PrakritiBin Portal API"
    APP_VERSION: str = "1.0.0"
    ENV: str = "production"
    DEBUG: bool = False

    DATABASE_URL: str = "postgresql+asyncpg://prakritibin:prakritibin@db:5432/prakritibin"
    DB_POOL_SIZE: int = 10
    DB_MAX_OVERFLOW: int = 20

    JWT_SECRET: str = "change-me-in-production-please"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24

    CORS_ORIGINS: list[str] = ["https://prakritibin.delhi.gov.in", "http://localhost:3000"]

    WASTE_PER_POD_PER_DAY_KG: int = 100
    LARVAE_RATIO: float = 0.18
    FRASS_RATIO: float = 0.25
    CO2_PER_KG: float = 0.19
    LARVAE_PRICE_INR: int = 50
    FRASS_PRICE_INR: int = 30
    CARBON_CREDIT_INR: float = 0.25
    LANDFILL_COST_INR: int = 95
    POD_CAPEX_INR: int = 52000
    POD_ANNUAL_OPEX_INR: int = 7200
    CO2_PER_CAR_PER_YEAR_KG: int = 4600

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
