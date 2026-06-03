import { API_BASE_URL } from '../config/api';

import { ApiError } from './auth';

export type ProfileResponse = {
  username: string;
  full_name: string;
  email: string;
  disabled: boolean;
};

export async function getProfileMe(accessToken: string): Promise<ProfileResponse> {
  const response = await fetch(`${API_BASE_URL}/profile/me`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    console.log('[Profile] /me error response:', {
      status: response.status,
      data,
    });
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : 'Unable to fetch profile.';
    throw new ApiError(message, response.status);
  }

  console.log('[Profile] /me success response:', data);
  return data as ProfileResponse;
}
