import { API_BASE_URL } from '../config/api';

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  username: string;
  full_name: string;
  email: string;
  password: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: {
    username: string;
    full_name: string;
    email: string;
    disabled: boolean;
  };
};

export type LoginResponse = AuthResponse;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function loginRequest(payload: LoginPayload): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.log('[Login] Error response:', {
      status: response.status,
      data,
    });
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : 'Unable to sign in. Please try again.';
    throw new ApiError(message, response.status);
  }

  console.log('[Login] Success response:', data);
  return data as LoginResponse;
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.log('[Register] Error response:', {
      status: response.status,
      data,
    });
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : 'Unable to create account. Please try again.';
    throw new ApiError(message, response.status);
  }

  console.log('[Register] Success response:', data);
  return data as AuthResponse;
}

export async function logoutRequest(accessToken: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.log('[Logout] Error response:', { status: response.status, data });
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : 'Unable to sign out.';
    throw new ApiError(message, response.status);
  }

  console.log('[Logout] Success response:', data);
  return data as { message: string };
}