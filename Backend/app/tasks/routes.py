from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from http import HTTPStatus
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.auth.schema import UserResponse
from app.db.database import get_db
from app.tasks.modals import Task
from app.tasks.schema import (
    TaskCreateResponse,
    TaskDeleteResponse,
    TaskGetResponse,
    TaskRequest,
    TaskResponse,
)

router = APIRouter(prefix="/tasks", tags=["tasks"])


def task_to_response(task: Task) -> TaskResponse:
    return TaskResponse(
        id=task.id,
        title=task.title,
        description=task.description,
        completed=task.completed,
        created_at=task.created_at,
        updated_at=task.updated_at,
    )


def get_user_task(db: Session, task_id: int, user_id: int) -> Task | None:
    return (
        db.query(Task)
        .filter(Task.id == task_id, Task.user_id == user_id)
        .first()
    )


@router.post("/", response_model=TaskCreateResponse)
async def create_task(
    task: TaskRequest,
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    new_task = Task(
        title=task.title,
        description=task.description,
        completed=task.completed,
        user_id=user.id,
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return TaskCreateResponse(task=task_to_response(new_task))


@router.get("/", response_model=TaskGetResponse)
async def get_tasks(
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    tasks = db.query(Task).filter(Task.user_id == user.id).all()
    return TaskGetResponse(tasks=[task_to_response(task) for task in tasks])


@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: int,
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = get_user_task(db, task_id, user.id)
    if not task:
        raise HTTPException(status_code=HTTPStatus.NOT_FOUND, detail="Task not found")
    return task_to_response(task)


@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: int,
    payload: TaskRequest,
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db_task = get_user_task(db, task_id, user.id)
    if not db_task:
        raise HTTPException(status_code=HTTPStatus.NOT_FOUND, detail="Task not found")

    db_task.title = payload.title
    db_task.description = payload.description
    db_task.completed = payload.completed
    db_task.updated_at = datetime.now()
    db.commit()
    db.refresh(db_task)
    return task_to_response(db_task)


@router.delete("/{task_id}", response_model=TaskDeleteResponse)
async def delete_task(
    task_id: int,
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db_task = get_user_task(db, task_id, user.id)
    if not db_task:
        raise HTTPException(status_code=HTTPStatus.NOT_FOUND, detail="Task not found")

    db.delete(db_task)
    db.commit()
    return TaskDeleteResponse()

@router.post("/{task_id}/complete", response_model=TaskResponse)
async def complete_task(
    task_id: int,
    user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = get_user_task(db, task_id, user.id)
    if not task:
        raise HTTPException(status_code=HTTPStatus.NOT_FOUND, detail="Task not found")
    task.completed = not task.completed
    task.updated_at = datetime.now()
    db.commit()
    db.refresh(task)
    return task_to_response(task)