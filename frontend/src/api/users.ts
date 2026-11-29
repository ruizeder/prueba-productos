import { apiClient } from './client';
import type { PaginatedResponse, Usuario, UsuarioFormData } from '../types';

export interface UserQueryParams {
  page?: number;
  search?: string;
  is_active?: 'true' | 'false' | '';
}

export async function getUsersRequest(
  params: UserQueryParams = {}
): Promise<PaginatedResponse<Usuario>> {
  const response = await apiClient.get<PaginatedResponse<Usuario>>('/usuarios/', {
    params: {
      page: params.page ?? 1,
      ...(params.search ? { search: params.search } : {}),
      ...(params.is_active ? { is_active: params.is_active } : {}),
    },
  });
  return response.data;
}

export async function createUserRequest(payload: UsuarioFormData): Promise<Usuario> {
  const response = await apiClient.post<Usuario>('/usuarios/', payload);
  return response.data;
}

export async function updateUserRequest(
  id: number,
  payload: UsuarioFormData
): Promise<Usuario> {
  const response = await apiClient.put<Usuario>(`/usuarios/${id}/`, payload);
  return response.data;
}

export async function toggleUserStatusRequest(id: number): Promise<Usuario> {
  const response = await apiClient.patch<Usuario>(`/usuarios/${id}/toggle-estado/`);
  return response.data;
}

export async function deleteUserRequest(id: number): Promise<void> {
  await apiClient.delete(`/usuarios/${id}/`);
}
