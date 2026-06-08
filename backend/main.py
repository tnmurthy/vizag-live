from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.v2 import civic
from core.config import settings

app = FastAPI(title="Telangana.live Compute Engine", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(civic.router, prefix="/api/v2/civic", tags=["Civic"])

@app.get("/")
async def root():
    return {"status": "online", "engine": "FastAPI 2.0"}
