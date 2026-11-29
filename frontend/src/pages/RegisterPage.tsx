import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { registerRequest } from '../api/auth';
import { useAuth } from '../context/useAuth';
import { extractApiError } from '../utils/formatters';

export function RegisterPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!username.trim() || !email.trim() || !password) {
      setError('Usuario, correo electrónico y contraseña están requeridos.');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    try {
      await registerRequest({
        username: username.trim(),
        email: email.trim(),
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        password,
      });
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err) {
      setError(extractApiError(err, 'No fue posible registrar el usuario.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light px-3 py-4">
      <div className="card shadow-sm border-0" style={{ maxWidth: '480px', width: '100%' }}>
        <div className="card-body p-4">
          <h1 className="h4 fw-bold text-center mb-1">Crear cuenta</h1>
          <p className="text-muted text-center small mb-4">
            Regístrate para administrar el catálogo de productos
          </p>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="reg-first-name" className="form-label">
                  Nombre
                </label>
                <input
                  id="reg-first-name"
                  type="text"
                  className="form-control"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="reg-last-name" className="form-label">
                  Apellido
                </label>
                <input
                  id="reg-last-name"
                  type="text"
                  className="form-control"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="col-12">
                <label htmlFor="reg-username" className="form-label">
                  Usuario <span className="text-danger">*</span>
                </label>
                <input
                  id="reg-username"
                  type="text"
                  className="form-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="col-12">
                <label htmlFor="reg-email" className="form-label">
                  Correo electrónico <span className="text-danger">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="reg-password" className="form-label">
                  Contraseña <span className="text-danger">*</span>
                </label>
                <input
                  id="reg-password"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="reg-confirm-password" className="form-label">
                  Confirmar contraseña <span className="text-danger">*</span>
                </label>
                <input
                  id="reg-confirm-password"
                  type="password"
                  className="form-control"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 mt-4"
              disabled={submitting}
            >
              {submitting ? 'Registrando...' : 'Registrarse'}
            </button>
          </form>

          <hr className="my-4" />

          <p className="text-center small text-muted mb-0">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-decoration-none fw-semibold">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

