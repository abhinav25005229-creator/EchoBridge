import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

# Render persistent disk path, otherwise local backend folder
DATA_DIR = Path(os.getenv("DATA_DIR", str(BASE_DIR)))

DATA_DIR.mkdir(parents=True, exist_ok=True)

DB_PATH = DATA_DIR / "echobridge.db"