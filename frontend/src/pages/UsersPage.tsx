import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  createUserRequest,
  deleteUserRequest,
  getUsersRequest,
  toggleUserStatusRequest,
  updateUserRequest,
} from '../api/users';
import { useAuth } from '../context/useAuth';
import type { Usuario, UsuarioFormData } from '../types';
import { extractApiError, formatDate } from '../utils/formatters';

const PAGE_SIZE = 10;

const EMPTY_FORM: UsuarioFormData = {
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  is_active: true,
  password: '',
};

export function UsersPage() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<Usuario[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'true' | 'false' | ''>('');
  const [refreshTick, setRefreshTick] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [formData, setFormData] = useState<UsuarioFormData>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [userToDelete, setUserToDelete] = useState<Usuario | null>(null);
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

    getUsersRequest({
      page,
      search: appliedSearch,
      is_active: statusFilter,
    })
      .then((data) => {
        if (!active) return;
        setUsers(data.results);
        setTotalCount(data.count);
        setHasNext(Boolean(data.next));
        setHasPrevious(Boolean(data.previous));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, 'No fue posible cargar la lista de usuarios.'));
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [page, appliedSearch, statusFilter, refreshTick]);

  const handleFilterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    triggerReload(1);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setStatusFilter('');
    triggerReload(1);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setFormData(EMPTY_FORM);
    setFormError(null);
    setShowFormModal(true);
  };

  const openEditModal = (user: Usuario) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      is_active: user.is_active,
      password: '',
    });
    setFormError(null);
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    if (saving) return;
    setShowFormModal(false);
    setEditingUser(null);
    setFormError(null);
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const username = formData.username.trim();
    const email = formData.email.trim();
    const password = formData.password ?? '';

    if (!username) {
      setFormError('El nombre de usuario es obligatorio.');
      return;
    }
    if (!email || !email.includes('@')) {
      setFormError('Ingresa un correo electrónico válido.');
      return;
    }
    if (!editingUser && password.length < 6) {
      setFormError('La contraseña es obligatoria y debe tener al menos 6 caracteres.');
      return;
    }
    if (editingUser && password.length > 0 && password.length < 6) {
      setFormError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    const payload: UsuarioFormData = {
      username,
      email,
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      is_active: formData.is_active,
      ...(password ? { password } : {}),
    };

    setSaving(true);
    try {
      if (editingUser) {
        await updateUserRequest(editingUser.id, payload);
        setFeedback(`Usuario "${username}" actualizado correctamente.`);
        triggerReload();
      } else {
        await createUserRequest(payload);
        setFeedback(`Usuario "${username}" creado correctamente.`);
        triggerReload(1);
      }
      setShowFormModal(false);
      setEditingUser(null);
    } catch (err) {
      setFormError(extractApiError(err, 'No se pudo guardar el usuario.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (user: Usuario) => {
    setTogglingId(user.id);
    setError(null);
    try {
      const updated = await toggleUserStatusRequest(user.id);
      setFeedback(
        `Usuario "${updated.username}" ${updated.is_active ? 'activado' : 'desactivado'} correctamente.`
      );
      triggerReload();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo cambiar el estado del usuario.'));
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteUserRequest(userToDelete.id);
      setFeedback(`Usuario "${userToDelete.username}" eliminado correctamente.`);
      setUserToDelete(null);
      if (users.length === 1 && page > 1) {
        triggerReload(page - 1);
      } else {
        triggerReload();
      }
    } catch (err) {
      setError(extractApiError(err, 'No se pudo eliminar el usuario.'));
      setUserToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const isEditingSelf = Boolean(editingUser && currentUser && editingUser.id === currentUser.id);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1">Administración de Usuarios</h1>
          <p className="text-muted mb-0">Gestiona cuentas, altas, ediciones y desactivación</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          + Nuevo usuario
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
              <label htmlFor="user-search" className="form-label small text-muted mb-1">
                Buscar por usuario, nombre o correo
              </label>
              <input
                id="user-search"
                type="text"
                className="form-control"
                placeholder="Ej. admin1 o correo@ejemplo.com"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="user-status-filter" className="form-label small text-muted mb-1">
                Estado
              </label>
              <select
                id="user-status-filter"
                className="form-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as 'true' | 'false' | '');
                  triggerReload(1);
                }}
              >
                <option value="">Todos</option>
                <option value="true">Activos</option>
                <option value="false">Inactivos</option>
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
                <th>Usuario</th>
                <th>Nombre completo</th>
                <th>Correo electrónico</th>
                <th className="text-center">Estado</th>
                <th>Alta</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-5">
                    <div className="spinner-border spinner-border-sm text-primary me-2" role="status" />
                    Cargando usuarios...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-4">
                    No se encontraron usuarios.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isSelf = currentUser?.id === user.id;
                  const fullName = `${user.first_name} ${user.last_name}`.trim() || '-';

                  return (
                    <tr key={user.id}>
                      <td className="text-muted">#{user.id}</td>
                      <td className="fw-semibold">
                        {user.username}{' '}
                        {isSelf && <span className="badge text-bg-info ms-1">Tú</span>}
                      </td>
                      <td>{fullName}</td>
                      <td>{user.email || '-'}</td>
                      <td className="text-center">
                        <span
                          className={`badge ${
                            user.is_active ? 'text-bg-success' : 'text-bg-secondary'
                          }`}
                        >
                          {user.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>{formatDate(user.date_joined)}</td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={() => openEditModal(user)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className={`btn ${
                              user.is_active ? 'btn-outline-warning' : 'btn-outline-success'
                            }`}
                            disabled={isSelf || togglingId === user.id}
                            title={
                              isSelf
                                ? 'No puedes desactivar tu propio usuario en sesión'
                                : undefined
                            }
                            onClick={() => void handleToggleStatus(user)}
                          >
                            {togglingId === user.id
                              ? 'Procesando...'
                              : user.is_active
                                ? 'Desactivar'
                                : 'Activar'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            disabled={isSelf}
                            title={
                              isSelf
                                ? 'No puedes eliminar tu propio usuario en sesión'
                                : undefined
                            }
                            onClick={() => setUserToDelete(user)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="small text-muted">
            Total: {totalCount} usuario{totalCount === 1 ? '' : 's'} (Página {page} de {totalPages})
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
                      {editingUser ? 'Editar usuario' : 'Nuevo usuario'}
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

                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label htmlFor="u-first-name" className="form-label">
                          Nombre
                        </label>
                        <input
                          id="u-first-name"
                          type="text"
                          className="form-control"
                          value={formData.first_name}
                          onChange={(e) =>
                            setFormData({ ...formData, first_name: e.target.value })
                          }
                          disabled={saving}
                        />
                      </div>

                      <div className="col-md-6">
                        <label htmlFor="u-last-name" className="form-label">
                          Apellido
                        </label>
                        <input
                          id="u-last-name"
                          type="text"
                          className="form-control"
                          value={formData.last_name}
                          onChange={(e) =>
                            setFormData({ ...formData, last_name: e.target.value })
                          }
                          disabled={saving}
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="u-username" className="form-label">
                        Usuario <span className="text-danger">*</span>
                      </label>
                      <input
                        id="u-username"
                        type="text"
                        className="form-control"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        disabled={saving}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="u-email" className="form-label">
                        Correo electrónico <span className="text-danger">*</span>
                      </label>
                      <input
                        id="u-email"
                        type="email"
                        className="form-control"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        disabled={saving}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="u-password" className="form-label">
                        {editingUser ? 'Nueva contraseña (opcional)' : 'Contraseña'}{' '}
                        {!editingUser && <span className="text-danger">*</span>}
                      </label>
                      <input
                        id="u-password"
                        type="password"
                        className="form-control"
                        placeholder={
                          editingUser
                            ? 'Déjalo vacío para mantener la actual'
                            : 'Mínimo 6 caracteres'
                        }
                        value={formData.password ?? ''}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        disabled={saving}
                      />
                    </div>

                    <div className="form-check">
                      <input
                        id="u-active"
                        type="checkbox"
                        className="form-check-input"
                        checked={formData.is_active}
                        disabled={saving || isEditingSelf}
                        onChange={(e) =>
                          setFormData({ ...formData, is_active: e.target.checked })
                        }
                      />
                      <label htmlFor="u-active" className="form-check-label">
                        Usuario activo
                      </label>
                      {isEditingSelf && (
                        <div className="form-text">
                          No puedes desactivar tu propio usuario en sesión.
                        </div>
                      )}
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
                      {saving ? 'Guardando...' : 'Guardar usuario'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}

      {userToDelete && (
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
                    onClick={() => !deleting && setUserToDelete(null)}
                    disabled={deleting}
                  />
                </div>
                <div className="modal-body">
                  <p className="mb-0">
                    ¿Deseas eliminar permanentemente al usuario{' '}
                    <strong>{userToDelete.username}</strong>? Si prefieres conservar el registro,
                    puedes cancelarlo y usar la opción Desactivar.
                  </p>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setUserToDelete(null)}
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
