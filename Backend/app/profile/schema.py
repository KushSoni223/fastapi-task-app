from pydantic import BaseModel

class ProfileResponse(BaseModel):
    username: str
    full_name: str
    email: str
    disabled: bool