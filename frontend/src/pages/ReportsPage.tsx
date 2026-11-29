import { useEffect, useState } from 'react';
import { getProductReportsRequest } from '../api/products';
import type { ReporteProductos } from '../types';
import { extractApiError, formatMXN } from '../utils/formatters';

export function ReportsPage() {
  const [report, setReport] = useState<ReporteProductos | null>(null);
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

    getProductReportsRequest()
      .then((data) => {
        if (!active) return;
        setReport(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, 'No fue posible cargar los reportes.'));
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
          <h1 className="h3 fw-bold mb-1">Reportes de Productos</h1>
          <p className="text-muted mb-0">
            Resumen por estado, inventario disponible y desglose por categoría
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm"
          onClick={handleRefresh}
          disabled={loading}
        >
          Actualizar reporte
        </button>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="text-muted mt-2 mb-0">Generando reporte...</p>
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

      {!loading && !error && report && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 text-muted text-uppercase mb-2">Registrados</h2>
                  <p className="display-6 fw-bold mb-0">{report.resumen.total_productos}</p>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 text-muted text-uppercase mb-2">Por estado</h2>
                  <div className="d-flex gap-2 align-items-center mt-2">
                    <span className="badge text-bg-success fs-6">
                      Activos: {report.resumen.activos}
                    </span>
                    <span className="badge text-bg-secondary fs-6">
                      Inactivos: {report.resumen.inactivos}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 text-muted text-uppercase mb-2">Stock total</h2>
                  <p className="display-6 fw-bold mb-0">{report.resumen.stock_total}</p>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 text-muted text-uppercase mb-2">Valor inventario</h2>
                  <p className="h4 fw-bold text-primary mb-0">
                    {formatMXN(report.resumen.valor_inventario_total)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white py-3">
              <h2 className="h5 fw-semibold mb-0">Productos por categoría</h2>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Categoría</th>
                    <th className="text-center">Total productos</th>
                    <th className="text-center">Activos</th>
                    <th className="text-center">Inactivos</th>
                    <th className="text-center">Stock total</th>
                    <th className="text-end">Valor de inventario</th>
                  </tr>
                </thead>
                <tbody>
                  {report.por_categoria.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-4">
                        No hay productos para agrupar por categoría.
                      </td>
                    </tr>
                  ) : (
                    report.por_categoria.map((item) => (
                      <tr key={item.categoria}>
                        <td className="fw-semibold">{item.categoria}</td>
                        <td className="text-center">{item.total_productos}</td>
                        <td className="text-center">
                          <span className="badge text-bg-success">{item.activos}</span>
                        </td>
                        <td className="text-center">
                          <span className="badge text-bg-secondary">{item.inactivos}</span>
                        </td>
                        <td className="text-center">{item.stock_total}</td>
                        <td className="text-end fw-semibold">
                          {formatMXN(item.valor_inventario)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h2 className="h5 fw-semibold mb-0">
                Productos activos con stock bajo (5 unidades o menos)
              </h2>
              <span className="badge text-bg-warning">{report.stock_bajo.length}</span>
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th className="text-end">Precio</th>
                    <th className="text-center">Stock disponible</th>
                  </tr>
                </thead>
                <tbody>
                  {report.stock_bajo.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No hay productos activos con stock bajo.
                      </td>
                    </tr>
                  ) : (
                    report.stock_bajo.map((product) => (
                      <tr key={product.id}>
                        <td className="text-muted">#{product.id}</td>
                        <td className="fw-semibold">{product.nombre}</td>
                        <td>{product.categoria}</td>
                        <td className="text-end">{formatMXN(product.precio)}</td>
                        <td className="text-center">
                          <span
                            className={`badge ${
                              product.stock === 0 ? 'text-bg-danger' : 'text-bg-warning'
                            }`}
                          >
                            {product.stock}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}