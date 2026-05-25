from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    SUPABASE_URL: str
    supabase_key: str
    supabase_service_key: str
    SUPABASE_JWT_SECRET: str
    GROQ_API_KEY: str
    FRONTEND_URL: str = "http://localhost:5173"

    model_config = {"env_file": ".env", "extra": "ignore"}

settings = Settings()