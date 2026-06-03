from datetime import datetime

from pydantic import BaseModel, ConfigDict


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    completed: bool
    created_at: datetime
    updated_at: datetime


class TaskRequest(BaseModel):
    title: str
    description: str
    completed: bool = False


class TaskCreateResponse(BaseModel):
    message: str = "Task created successfully"
    task: TaskResponse


class TaskGetResponse(BaseModel):
    tasks: list[TaskResponse]


class TaskDeleteResponse(BaseModel):
    message: str = "Task deleted successfully"
