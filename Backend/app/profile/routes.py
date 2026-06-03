from fastapi import APIRouter, Depends
from app.profile.schema import ProfileResponse
from app.auth.dependencies import get_current_user
from app.auth.schema import UserResponse

router = APIRouter(prefix="/profile", tags=["profile"])

@router.get("/me", response_model=ProfileResponse)
async def get_profile(user: UserResponse = Depends(get_current_user)):
    return user