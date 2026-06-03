from fastapi import APIRouter, Depends, HTTPException
from http import HTTPStatus
from sqlalchemy.orm import Session

from app.auth.schema import LoginRequest, LogoutResponse, TokenResponse
from app.auth.security import create_access_token, hash_password, verify_password
from app.db.database import get_db
from app.users.modals import User
from app.users.mappers import to_user_response
from app.users.schemas import UserRequest
from app.auth.dependencies import get_current_user
from app.auth.schema import UserResponse
from app.users.services import get_user_by_email

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = get_user_by_email(db, request.email)
    if not user:
        raise HTTPException(status_code=HTTPStatus.NOT_FOUND, detail="User not found")
    if not verify_password(request.password, user.hashed_password):
        raise HTTPException(status_code=HTTPStatus.UNAUTHORIZED, detail="Invalid password")
    access_token = create_access_token({"sub": user.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": to_user_response(user).model_dump(),
    }


@router.post("/register", response_model=TokenResponse)
async def register(request: UserRequest, db: Session = Depends(get_db)):
    existing_user = get_user_by_email(db, request.email)
    if existing_user:
        raise HTTPException(status_code=HTTPStatus.BAD_REQUEST, detail="User already exists")

    user = User(
        email=request.email,
        username=request.username,
        full_name=request.full_name,
        hashed_password=hash_password(request.password),
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    access_token = create_access_token({"sub": user.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": to_user_response(user).model_dump(),
    }

@router.post("/logout", response_model=LogoutResponse)
async def logout(_user: UserResponse = Depends(get_current_user)):
    return LogoutResponse()