import { API_BASE_URL } from '../config/api';

import { ApiError } from './auth';

export type TaskPayload = {
  title: string;
  description: string;
  completed?: boolean;
};

export type TaskItem = {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
};

export type CreateTaskResponse = {
  message: string;
  task: TaskItem;
};

export type GetTasksResponse = {
  tasks: TaskItem[];
};

export type DeleteTaskResponse = {
  message: string;
};

function authHeaders(accessToken: string, withBody = false) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
  };
  if (withBody) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

async function parseError(response: Response, fallback: string) {
  const data = await response.json().catch(() => null);
  const message =
    typeof data?.detail === 'string' ? data.detail : fallback;
  throw new ApiError(message, response.status);
}

export async function createTask(
  accessToken: string,
  payload: TaskPayload,
): Promise<CreateTaskResponse> {
  const response = await fetch(`${API_BASE_URL}/tasks/`, {
    method: 'POST',
    headers: authHeaders(accessToken, true),
    body: JSON.stringify({
      title: payload.title,
      description: payload.description,
      completed: payload.completed ?? false,
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.log('[Tasks] Create error:', { status: response.status, data });
    await parseError(response, 'Unable to create task.');
  }

  console.log('[Tasks] Create success:', data);
  return data as CreateTaskResponse;
}

export async function getTasks(accessToken: string): Promise<GetTasksResponse> {
  const response = await fetch(`${API_BASE_URL}/tasks/`, {
    headers: authHeaders(accessToken),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.log('[Tasks] List error:', { status: response.status, data });
    await parseError(response, 'Unable to load tasks.');
  }

  console.log('[Tasks] List success:', data);
  return data as GetTasksResponse;
}

export async function getTaskById(
  accessToken: string,
  taskId: number,
): Promise<TaskItem> {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    headers: authHeaders(accessToken),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.log('[Tasks] Get by id error:', { status: response.status, data });
    await parseError(response, 'Unable to load task.');
  }

  console.log('[Tasks] Get by id success:', data);
  return data as TaskItem;
}

export async function updateTask(
  accessToken: string,
  taskId: number,
  payload: TaskPayload,
): Promise<TaskItem> {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: 'PUT',
    headers: authHeaders(accessToken, true),
    body: JSON.stringify({
      title: payload.title,
      description: payload.description,
      completed: payload.completed ?? false,
    }),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.log('[Tasks] Update error:', { status: response.status, data });
    await parseError(response, 'Unable to update task.');
  }

  console.log('[Tasks] Update success:', data);
  return data as TaskItem;
}

export async function deleteTask(
  accessToken: string,
  taskId: number,
): Promise<DeleteTaskResponse> {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: 'DELETE',
    headers: authHeaders(accessToken),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.log('[Tasks] Delete error:', { status: response.status, data });
    await parseError(response, 'Unable to delete task.');
  }

  console.log('[Tasks] Delete success:', data);
  return data as DeleteTaskResponse;
}

export async function completeTask(
  accessToken: string,
  taskId: number,
): Promise<TaskItem> {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/complete`, {
    method: 'POST',
    headers: authHeaders(accessToken),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.log('[Tasks] Complete error:', { status: response.status, data });
    await parseError(response, 'Unable to update task status.');
  }

  console.log('[Tasks] Complete success:', data);
  return data as TaskItem;
}

export function taskToNote(task: TaskItem) {
  return {
    id: String(task.id),
    title: task.title,
    content: task.description,
    completed: task.completed,
    createdAt: task.created_at,
    updatedAt: task.updated_at,
  };
}
