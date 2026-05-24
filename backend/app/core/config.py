from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    SUPABASE_URL: str
    SUPABASE_KEY: str
    SUPABASE_SERVICE_KEY: str
    ANTHROPIC_API_KEY: str
    ADZUNA_APP_ID: str
    ADZUNA_APP_KEY: str
    YOUTUBE_API_KEY: str
    SECRET_KEY: str
    FRONTEND_URL: str = 'http://localhost:5173'

    class Config:
        env_file = '.env'

settings = Settings()
