import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")


def _require(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise ValueError(f"{name} is not set in .env")
    return value


DATABASE_URL = _require("DATABASE_URL")
SECRET_KEY = _require("SECRET_KEY")
ALGORITHM = _require("ALGORITHM")
ACCESS_TOKEN_EXPIRE_MINUTES = int(_require("ACCESS_TOKEN_EXPIRE_MINUTES"))
