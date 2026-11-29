import { apiClient } from './client';
import type { LoginPayload, LoginResponse, RegisterPayload, Usuario } from '../types';

export async function loginRequest(payload: LoginPayload): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/login/', payload);
  return response.data;
}

export async function registerRequest(payload: RegisterPayload): Promise<Usuario> {
  const response = await apiClient.post<Usuario>('/auth/register/', payload);
  return response.data;
}

export async function fetchMeRequest(): Promise<Usuario> {
  const response = await apiClient.get<Usuario>('/usuarios/me/');
  return response.data;
}
