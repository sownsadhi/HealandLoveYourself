"""
Heal and Love Yourself — Backend
Privacy-first: no PII is stored from clients.
Backend serves ElevenLabs TTS with permanent caching by (voice_id, text) hash.
"""
import base64
import hashlib
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from starlette.middleware.cors import CORSMiddleware

from elevenlabs.client import ElevenLabs

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# Mongo (used only for TTS audio cache — no PII)
mongo_url = os.environ["MONGO_URL"]
mongo_client = AsyncIOMotorClient(mongo_url)
db = mongo_client[os.environ["DB_NAME"]]

# ElevenLabs
EL_KEY = os.environ.get("ELEVENLABS_API_KEY", "")
SERENA_VOICE_ID = os.environ.get("SERENA_VOICE_ID", "pMsXgVXv3BLzUgSXRplE")
eleven = ElevenLabs(api_key=EL_KEY) if EL_KEY else None

app = FastAPI(title="Heal and Love Yourself API")
api_router = APIRouter(prefix="/api")

logger = logging.getLogger("haly")
logging.basicConfig(level=logging.INFO)


class TTSRequest(BaseModel):
    text: str
    voice_id: str | None = None


class TTSResponse(BaseModel):
    audio_b64: str = Field(..., description="base64 mp3 audio")
    cached: bool = False
    voice_id: str


@api_router.get("/")
async def root():
    return {"app": "Heal and Love Yourself", "status": "ok"}


@api_router.get("/voice/health")
async def voice_health():
    return {"configured": bool(eleven), "voice_id": SERENA_VOICE_ID}


def _cache_key(voice_id: str, text: str) -> str:
    return hashlib.sha256(f"{voice_id}::{text}".encode("utf-8")).hexdigest()


@api_router.post("/voice/tts", response_model=TTSResponse)
async def tts(req: TTSRequest):
    if not eleven:
        raise HTTPException(503, "ElevenLabs not configured")
    voice_id = (req.voice_id or SERENA_VOICE_ID).strip()
    text = req.text.strip()
    if not text:
        raise HTTPException(400, "text is required")
    if len(text) > 600:
        raise HTTPException(400, "text too long (max 600 chars)")

    key = _cache_key(voice_id, text)

    # cache hit
    cached = await db.tts_cache.find_one({"_id": key}, {"_id": 0, "audio_b64": 1})
    if cached and cached.get("audio_b64"):
        return TTSResponse(audio_b64=cached["audio_b64"], cached=True, voice_id=voice_id)

    # generate
    try:
        audio_chunks = eleven.text_to_speech.convert(
            text=text,
            voice_id=voice_id,
            model_id="eleven_multilingual_v2",
            output_format="mp3_44100_128",
            voice_settings={
                "stability": 0.55,
                "similarity_boost": 0.85,
                "style": 0.25,
                "use_speaker_boost": True,
            },
        )
        audio_bytes = b"".join(audio_chunks)
        if not audio_bytes:
            raise HTTPException(502, "Empty audio from ElevenLabs")
        audio_b64 = base64.b64encode(audio_bytes).decode("ascii")
    except HTTPException:
        raise
    except Exception as exc:  # noqa: BLE001
        logger.exception("TTS generation failed")
        raise HTTPException(502, f"TTS error: {exc}") from exc

    await db.tts_cache.update_one(
        {"_id": key},
        {"$set": {"audio_b64": audio_b64, "voice_id": voice_id, "text": text}},
        upsert=True,
    )
    return TTSResponse(audio_b64=audio_b64, cached=False, voice_id=voice_id)


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    mongo_client.close()
