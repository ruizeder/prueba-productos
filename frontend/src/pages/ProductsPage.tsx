import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  createProductRequest,
  deleteProductRequest,
  getProductsRequest,
  updateProductRequest,
} from '../api/products';
import type { EstadoProducto, Producto, ProductoFormData } from '../types';
import { extractApiError, formatDate, formatMXN } from '../utils/formatters';

const PAGE_SIZE = 10;

const EMPTY_FORM: ProductoFormData = {
  nombre: '',
  descripcion: '',
  precio: '',
  categoria: '',
  stock: 0,
  estado: 'activo',
};

export function ProductsPage() {
  const [products, setProducts] = useState<Producto[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [estadoFilter, setEstadoFilter] = useState<EstadoProducto | ''>('');
  const [refreshTick, setRefreshTick] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  const [formData, setFormData] = useState<ProductoFormData>(EMPTY_FORM);
  const [stockInput, setStockInput] = useState('0');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [productToDelete, setProductToDelete] = useState<Producto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const triggerReload = (targetPage?: number) => {
    setLoading(true);
    setError(null);
    if (targetPage !== undefined) {
      setPage(targetPage);
    }
    setRefreshTick((prev) => prev + 1);
  };

  useEffect(() => {
    let active = true;

    getProductsRequest({
      page,
      search: appliedSearch,
      estado: estadoFilter,
    })
      .then((data) => {
        if (!active) return;
        setProducts(data.results);
        setTotalCount(data.count);
        setHasNext(Boolean(data.next));
        setHasPrevious(Boolean(data.previous));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, 'No fue posible cargar el listado de productos.'));
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [page, appliedSearch, estadoFilter, refreshTick]);

  const handleFilterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    triggerReload(1);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setEstadoFilter('');
    triggerReload(1);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData(EMPTY_FORM);
    setStockInput('0');
    setFormError(null);
    setShowFormModal(true);
  };

  const openEditModal = (product: Producto) => {
    setEditingProduct(product);
    setFormData({
      nombre: product.nombre,
      descripcion: product.descripcion || '',
      precio: product.precio,
      categoria: product.categoria,
      stock: product.stock,
      estado: product.estado,
    });
    setStockInput(String(product.stock));
    setFormError(null);
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    if (saving) return;
    setShowFormModal(false);
    setEditingProduct(null);
    setFormError(null);
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nombre = formData.nombre.trim();
    const categoria = formData.categoria.trim();
    const precioNum = Number(formData.precio);
    const stockNum = Number(stockInput);

    if (!nombre) {
      setFormError('El nombre del producto es obligatorio.');
      return;
    }
    if (!categoria) {
      setFormError('La categoría es obligatoria.');
      return;
    }
    if (!formData.precio || Number.isNaN(precioNum) || precioNum <= 0) {
      setFormError('El precio debe ser un número mayor a 0.');
      return;
    }
    if (
      stockInput.trim() === '' ||
      Number.isNaN(stockNum) ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      setFormError('El stock debe ser un número entero mayor o igual a 0.');
      return;
    }

    const payload: ProductoFormData = {
      nombre,
      descripcion: formData.descripcion.trim(),
      precio: precioNum.toFixed(2),
      categoria,
      stock: stockNum,
      estado: formData.estado,
    };

    setSaving(true);
    try {
      if (editingProduct) {
        await updateProductRequest(editingProduct.id, payload);
        setFeedback(`Producto "${nombre}" actualizado correctamente.`);
        triggerReload();
      } else {
        await createProductRequest(payload);
        setFeedback(`Producto "${nombre}" creado correctamente.`);
        triggerReload(1);
      }
      setShowFormModal(false);
      setEditingProduct(null);
    } catch (err) {
      setFormError(extractApiError(err, 'No se pudo guardar el producto.'));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteProductRequest(productToDelete.id);
      setFeedback(`Producto "${productToDelete.nombre}" eliminado correctamente.`);
      setProductToDelete(null);
      if (products.length === 1 && page > 1) {
        triggerReload(page - 1);
      } else {
        triggerReload();
      }
    } catch (err) {
      setError(extractApiError(err, 'No se pudo eliminar el producto.'));
      setProductToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1">Catálogo de Productos</h1>
          <p className="text-muted mb-0">Administra inventario, precios en MXN y estados</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + Nuevo producto
        </button>
      </div>

      {feedback && (
        <div className="alert alert-success alert-dismissible fade show py-2" role="alert">
          {feedback}
          <button
            type="button"
            className="btn-close"
            aria-label="Cerrar"
            onClick={() => setFeedback(null)}
          />
        </div>
      )}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <form className="row g-2 align-items-end" onSubmit={handleFilterSubmit}>
            <div className="col-md-5">
              <label htmlFor="prod-search" className="form-label small text-muted mb-1">
                Buscar por nombre o categoría
              </label>
              <input
                id="prod-search"
                type="text"
                className="form-control"
                placeholder="Ej. Laptop o Electrónica"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="prod-estado-filter" className="form-label small text-muted mb-1">
                Estado
              </label>
              <select
                id="prod-estado-filter"
                className="form-select"
                value={estadoFilter}
                onChange={(e) => {
                  setEstadoFilter(e.target.value as EstadoProducto | '');
                  triggerReload(1);
                }}
              >
                <option value="">Todos</option>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>

            <div className="col-md-4 d-flex gap-2">
              <button type="submit" className="btn btn-outline-primary">
                Buscar
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleClearFilters}
              >
                Limpiar
              </button>
            </div>
          </form>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => triggerReload()}
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th className="text-end">Precio</th>
                <th className="text-center">Stock</th>
                <th className="text-center">Estado</th>
                <th>Registro</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2" role="status" />
                    Cargando productos...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center text-muted py-4">
                    No se encontraron productos registrados.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id}>
                    <td className="text-muted">#{product.id}</td>
                    <td>
                      <div className="fw-semibold">{product.nombre}</div>
                      {product.descripcion && (
                        <div className="small text-muted text-truncate" style={{ maxWidth: '240px' }}>
                          {product.descripcion}
                        </div>
                      )}
                    </td>
                    <td>{product.categoria}</td>
                    <td className="text-end fw-semibold">{formatMXN(product.precio)}</td>
                    <td className="text-center">
                      <span className={product.stock <= 5 ? 'text-danger fw-semibold' : ''}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="text-center">
                      <span
                        className={`badge ${
                          product.estado === 'activo' ? 'text-bg-success' : 'text-bg-secondary'
                        }`}
                      >
                        {product.estado === 'activo' ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>{formatDate(product.fecha_registro)}</td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-outline-primary"
                          onClick={() => openEditModal(product)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          onClick={() => setProductToDelete(product)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="small text-muted">
            Total: {totalCount} producto{totalCount === 1 ? '' : 's'} (Página {page} de {totalPages})
          </span>
          <div className="btn-group btn-group-sm">
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={!hasPrevious || loading}
              onClick={() => triggerReload(Math.max(1, page - 1))}
            >
              Anterior
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={!hasNext || loading}
              onClick={() => triggerReload(page + 1)}
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {showFormModal && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" tabIndex={-1} role="dialog" aria-modal="true">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <form onSubmit={handleFormSubmit} noValidate>
                  <div className="modal-header">
                    <h2 className="modal-title h5">
                      {editingProduct ? 'Editar producto' : 'Nuevo producto'}
                    </h2>
                    <button
                      type="button"
                      className="btn-close"
                      aria-label="Cerrar"
                      onClick={closeFormModal}
                      disabled={saving}
                    />
                  </div>
                  <div className="modal-body">
                    {formError && (
                      <div className="alert alert-danger py-2 small" role="alert">
                        {formError}
                      </div>
                    )}

                    <div className="mb-3">
                      <label htmlFor="form-nombre" className="form-label">
                        Nombre <span className="text-danger">*</span>
                      </label>
                      <input
                        id="form-nombre"
                        type="text"
                        className="form-control"
                        maxLength={120}
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        disabled={saving}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="form-descripcion" className="form-label">
                        Descripción
                      </label>
                      <textarea
                        id="form-descripcion"
                        className="form-control"
                        rows={2}
                        value={formData.descripcion}
                        onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                        disabled={saving}
                      />
                    </div>

                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label htmlFor="form-categoria" className="form-label">
                          Categoría <span className="text-danger">*</span>
                        </label>
                        <input
                          id="form-categoria"
                          type="text"
                          className="form-control"
                          maxLength={80}
                          value={formData.categoria}
                          onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                          disabled={saving}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="form-estado" className="form-label">
                          Estado
                        </label>
                        <select
                          id="form-estado"
                          className="form-select"
                          value={formData.estado}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              estado: e.target.value as EstadoProducto,
                            })
                          }
                          disabled={saving}
                        >
                          <option value="activo">Activo</option>
                          <option value="inactivo">Inactivo</option>
                        </select>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label htmlFor="form-precio" className="form-label">
                          Precio (MXN) <span className="text-danger">*</span>
                        </label>
                        <input
                          id="form-precio"
                          type="number"
                          step="0.01"
                          min="0.01"
                          className="form-control"
                          value={formData.precio}
                          onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                          disabled={saving}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="form-stock" className="form-label">
                          Stock <span className="text-danger">*</span>
                        </label>
                        <input
                          id="form-stock"
                          type="number"
                          step="1"
                          min="0"
                          className="form-control"
                          value={stockInput}
                          onChange={(e) => setStockInput(e.target.value)}
                          disabled={saving}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={closeFormModal}
                      disabled={saving}
                    >
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? 'Guardando...' : 'Guardar producto'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}

      {productToDelete && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" tabIndex={-1} role="dialog" aria-modal="true">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h2 className="modal-title h5">Confirmar eliminación</h2>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Cerrar"
                    onClick={() => !deleting && setProductToDelete(null)}
                    disabled={deleting}
                  />
                </div>
                <div className="modal-body">
                  <p className="mb-0">
                    ¿Estás seguro de que deseas eliminar el producto{' '}
                    <strong>{productToDelete.nombre}</strong>? Esta acción no se puede deshacer.
                  </p>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setProductToDelete(null)}
                    disabled={deleting}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => void confirmDelete()}
                    disabled={deleting}
                  >
                    {deleting ? 'Eliminando...' : 'Sí, eliminar'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}