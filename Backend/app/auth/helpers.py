from sqlalchemy.orm import Session
from app.users.modals import User

fake_users_db = {
    "johndoe@example.com": {
        "username": "johndoe",
        "full_name": "John Doe",
        "email": "johndoe@example.com",
        "password": "$2b$12$vgPRzTkWqYEYhbGkZ3tXsuM240zf/xkh/6ldI5UDaLGN0j6IOU5R.",
        "disabled": False,
    }
}


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email).first()