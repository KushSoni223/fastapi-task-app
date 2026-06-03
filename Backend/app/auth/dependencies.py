from http import HTTPStatus

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.auth.schema import UserResponse
from app.core.config import ALGORITHM, SECRET_KEY
from app.db.database import get_db
from app.users.mappers import to_user_response
from app.users.services import get_user_by_email

oAuth2Scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(
    token: str = Depends(oAuth2Scheme),
    db: Session = Depends(get_db),
) -> UserResponse:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        user = get_user_by_email(db, user_id) if user_id else None
        if not user:
            raise HTTPException(status_code=HTTPStatus.UNAUTHORIZED, detail="User not found")
        return to_user_response(user)
    except JWTError:
        raise HTTPException(status_code=HTTPStatus.UNAUTHORIZED, detail="Invalid token")
