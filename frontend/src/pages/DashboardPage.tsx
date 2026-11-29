import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/useAuth';
import type { PaginatedResponse, ReporteProductos, Usuario } from '../types';
import { extractApiError, formatMXN } from '../utils/formatters';

interface DashboardMetrics {
  totalProductos: number;
  productosActivos: number;
  productosInactivos: number;
  stockTotal: number;
  valorInventario: number;
  totalUsuarios: number;
}

export function DashboardPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const handleRefresh = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  };

  useEffect(() => {
    let active = true;

    Promise.all([
      apiClient.get<ReporteProductos>('/productos/reportes/'),
      apiClient.get<PaginatedResponse<Usuario>>('/usuarios/?page=1'),
    ])
      .then(([reporteRes, usuariosRes]) => {
        if (!active) return;
        const { resumen } = reporteRes.data;
        setMetrics({
          totalProductos: resumen.total_productos,
          productosActivos: resumen.activos,
          productosInactivos: resumen.inactivos,
          stockTotal: resumen.stock_total,
          valorInventario: resumen.valor_inventario_total,
          totalUsuarios: usuariosRes.data.count,
        });
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, 'No fue posible cargar el resumen del dashboard.'));
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [refreshTick]);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1">Dashboard administrativo</h1>
          <p className="text-muted mb-0">
            Bienvenido, {user?.first_name || user?.username}. Resumen general del sistema.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={handleRefresh}
          disabled={loading}
        >
          Actualizar resumen
        </button>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="text-muted mt-2 mb-0">Cargando indicadores...</p>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={handleRefresh}
          >
            Reintentar
          </button>
        </div>
      )}

      {!loading && !error && metrics && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 text-muted text-uppercase mb-2">Total de productos</h2>
                  <p className="display-6 fw-bold text-primary mb-1">{metrics.totalProductos}</p>
                  <p className="small text-muted mb-0">
                    {metrics.productosActivos} activos / {metrics.productosInactivos} inactivos
                  </p>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 text-muted text-uppercase mb-2">Total de usuarios</h2>
                  <p className="display-6 fw-bold text-success mb-1">{metrics.totalUsuarios}</p>
                  <p className="small text-muted mb-0">Cuentas registradas en el sistema</p>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 text-muted text-uppercase mb-2">Unidades en stock</h2>
                  <p className="display-6 fw-bold text-dark mb-1">{metrics.stockTotal}</p>
                  <p className="small text-muted mb-0">Suma total de existencias</p>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 text-muted text-uppercase mb-2">Valor del inventario</h2>
                  <p className="h3 fw-bold text-dark mb-1">{formatMXN(metrics.valorInventario)}</p>
                  <p className="small text-muted mb-0">Moneda nacional (MXN)</p>
                </div>
              </div>
            </div>
          </div>

          <h2 className="h5 fw-semibold mb-3">Accesos rápidos</h2>
          <div className="row g-3">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex flex-column justify-content-between">
                  <div>
                    <h3 className="h5 fw-semibold">Catálogo de Productos</h3>
                    <p className="text-muted small">
                      Consulta el listado paginado, registra nuevos productos, edita precios o elimina registros.
                    </p>
                  </div>
                  <Link to="/productos" className="btn btn-primary btn-sm align-self-start">
                    Ir a Productos
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex flex-column justify-content-between">
                  <div>
                    <h3 className="h5 fw-semibold">Administración de Usuarios</h3>
                    <p className="text-muted small">
                      Da de alta usuarios, actualiza información o activa/desactiva cuentas del sistema.
                    </p>
                  </div>
                  <Link to="/usuarios" className="btn btn-primary btn-sm align-self-start">
                    Ir a Usuarios
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex flex-column justify-content-between">
                  <div>
                    <h3 className="h5 fw-semibold">Reportes</h3>
                    <p className="text-muted small">
                      Visualiza el resumen por categoría, el estado de inventario y alertas de stock bajo.
                    </p>
                  </div>
                  <Link to="/reportes" className="btn btn-primary btn-sm align-self-start">
                    Ir a Reportes
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
