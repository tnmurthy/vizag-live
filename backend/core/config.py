from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    # Tables live in this schema of the shared Supabase project; `public`
    # there belongs to other apps.
    SUPABASE_SCHEMA: str = "vizag"
    GEMINI_API_KEY: str = ""
    # data.gov.in API key — works for ALL data.gov.in resources (AGMARKNET, UDISE+, etc.)
    # Register free at https://data.gov.in/user/register to get your key.
    AGMARKNET_API_KEY: str = ""
    # UDISE+ school data resource ID from data.gov.in
    # Find it at: https://data.gov.in/catalog/school-report-cards → Andhra Pradesh
    # Copy the UUID from the API Explorer tab and paste here.
    UDISE_RESOURCE_ID: str = ""
    VAPID_PRIVATE_KEY: str = ""
    VAPID_EMAIL: str = "admin@vizag.live"
    # Comma-separated list of allowed CORS origins.
    # Production: "https://vizag.live,https://www.vizag.live"
    # Development: "http://localhost:3000"
    ALLOWED_ORIGINS: str = "http://localhost:3000"

    model_config = {
        "env_file": ".env",
        "extra": "ignore",  # allow extra env vars without crashing
    }

settings = Settings()
