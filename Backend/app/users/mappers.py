from app.auth.schema import UserResponse
from app.users.modals import User


def to_user_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        username=user.username,
        full_name=user.full_name,
        email=user.email,
        disabled=not user.is_active,
    )
