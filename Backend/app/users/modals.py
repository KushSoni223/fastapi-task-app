from datetime import datetime

import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    email: Mapped[str] = mapped_column(sa.String, unique=True, index=True)
    username: Mapped[str] = mapped_column(sa.String, unique=True, index=True)
    full_name: Mapped[str] = mapped_column(sa.String)
    hashed_password: Mapped[str] = mapped_column(sa.String)
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(default=datetime.now)
    updated_at: Mapped[datetime] = mapped_column(default=datetime.now)
