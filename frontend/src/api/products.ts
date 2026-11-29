import { apiClient } from './client';
import type {
  EstadoProducto,
  PaginatedResponse,
  Producto,
  ProductoFormData,
  ReporteProductos,
} from '../types';

export interface ProductQueryParams {
  page?: number;
  search?: string;
  estado?: EstadoProducto | '';
}

export async function getProductsRequest(
  params: ProductQueryParams = {}
): Promise<PaginatedResponse<Producto>> {
  const response = await apiClient.get<PaginatedResponse<Producto>>('/productos/', {
    params: {
      page: params.page ?? 1,
      ...(params.search ? { search: params.search } : {}),
      ...(params.estado ? { estado: params.estado } : {}),
    },
  });
  return response.data;
}

export async function createProductRequest(payload: ProductoFormData): Promise<Producto> {
  const response = await apiClient.post<Producto>('/productos/', payload);
  return response.data;
}

export async function updateProductRequest(
  id: number,
  payload: ProductoFormData
): Promise<Producto> {
  const response = await apiClient.put<Producto>(`/productos/${id}/`, payload);
  return response.data;
}

export async function deleteProductRequest(id: number): Promise<void> {
  await apiClient.delete(`/productos/${id}/`);
}

export async function getProductReportsRequest(): Promise<ReporteProductos> {
  const response = await apiClient.get<ReporteProductos>('/productos/reportes/');
  return response.data;
}
