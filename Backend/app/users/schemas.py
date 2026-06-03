from pydantic import BaseModel


class UserRequest(BaseModel):
    username: str
    full_name: str
    email: str
    password: str
