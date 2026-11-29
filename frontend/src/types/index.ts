export type EstadoProducto = 'activo' | 'inactivo';

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: string;
  categoria: string;
  stock: number;
  estado: EstadoProducto;
  fecha_registro: string;
}

export interface ProductoFormData {
  nombre: string;
  descripcion: string;
  precio: string;
  categoria: string;
  stock: number;
  estado: EstadoProducto;
}

export interface Usuario {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  date_joined?: string;
}

export interface UsuarioFormData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  password?: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: Usuario;
}

export interface RegisterPayload {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
}

export interface ResumenReporte {
  total_productos: number;
  activos: number;
  inactivos: number;
  stock_total: number;
  valor_inventario_total: number;
}

export interface CategoriaReporte {
  categoria: string;
  total_productos: number;
  activos: number;
  inactivos: number;
  stock_total: number;
  valor_inventario: number;
}

export interface ReporteProductos {
  resumen: ResumenReporte;
  por_categoria: CategoriaReporte[];
  stock_bajo: Producto[];
}
