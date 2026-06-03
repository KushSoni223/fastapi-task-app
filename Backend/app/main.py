from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth.routes import router as auth_router
from app.profile.routes import router as profile_router
from app.tasks.routes import router as tasks_router
from app.db.database import Base
from app.db.database import engine
from app.users.modals import User  # noqa: F401
from app.tasks.modals import Task  # noqa: F401

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(tasks_router)