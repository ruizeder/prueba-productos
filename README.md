# Plataforma de Administración de Catálogo de Productos

Aplicación web full stack para la administración de un catálogo de productos, gestión de usuarios, panel de métricas y reportes de inventario, con autenticación mediante JWT.

Las respuestas a las preguntas teóricas de la prueba se encuentran en [RESPUESTAS.md](./RESPUESTAS.md).

## Stack tecnológico

* **Frontend:** React, TypeScript, Vite, React Router, Axios, Bootstrap 5.
* **Backend:** Python, Django, Django REST Framework, SimpleJWT, django-cors-headers.
* **Base de datos:** PostgreSQL.

## Estructura del proyecto

```text
.
├── backend/                # API REST en Django + DRF
│   ├── accounts/           # Autenticación JWT, registro y CRUD de usuarios
│   ├── products/           # Modelo Producto, CRUD, validaciones y reportes
│   ├── config/             # Configuración principal y router de DRF
│   ├── .env.example
│   ├── manage.py
│   └── requirements.txt
├── frontend/               # Aplicación SPA en React + TypeScript
│   ├── src/
│   │   ├── api/            # Cliente Axios con interceptores JWT y endpoints
│   │   ├── components/     # Layout y protección de rutas
│   │   ├── context/        # Estado global de sesión
│   │   ├── pages/          # Login, Registro, Dashboard, Productos, Usuarios, Reportes
│   │   ├── types/          # Interfaces TypeScript (Producto, Usuario, Reportes)
│   │   └── utils/          # Formato moneda MXN, fechas y manejo de errores
│   ├── .env.example
│   └── package.json
├── .gitignore
├── README.md
└── RESPUESTAS.md
```

## Requisitos previos

* Python 3.10 o superior
* Node.js 18 o superior y npm
* PostgreSQL en ejecución

## Instalación y ejecución en local

### 1. Crear la base de datos en PostgreSQL

Accede a `psql` o pgAdmin y crea la base de datos:

```sql
CREATE DATABASE catalogo_db;
```

### 2. Configurar y levantar el Backend

Abre una terminal en `backend/`:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Crea el archivo `backend/.env` tomando como base `backend/.env.example`:

```env
SECRET_KEY=tu-clave-secreta-local
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=catalogo_db
DB_USER=postgres
DB_PASSWORD=tu_password_postgres
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Aplica las migraciones y arranca el servidor de desarrollo:

```powershell
python manage.py migrate
python manage.py runserver
```

La API quedará disponible en `http://127.0.0.1:8000/api/`.

### 3. Configurar y levantar el Frontend

Abre una segunda terminal en `frontend/`:

```powershell
npm install
```

Crea el archivo `frontend/.env` tomando como base `frontend/.env.example`:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Inicia el servidor de desarrollo:

```powershell
npm run dev
```

La aplicación web quedará disponible en `http://localhost:5173/`.

## Endpoints principales de la API

### Autenticación (públicos)
* `POST /api/auth/register/` — Registro de un nuevo usuario.
* `POST /api/auth/login/` — Inicio de sesión; devuelve `access`, `refresh` y `user`.
* `POST /api/auth/refresh/` — Renueva el `access` token.

### Productos (protegidos con Bearer JWT)
* `GET /api/productos/` — Listado paginado (filtros opcionales: `search`, `estado`, `categoria`).
* `POST /api/productos/` — Crear producto.
* `GET /api/productos/{id}/` — Consultar producto por ID.
* `PUT /api/productos/{id}/` — Actualizar producto completo.
* `PATCH /api/productos/{id}/` — Actualización parcial.
* `DELETE /api/productos/{id}/` — Eliminar producto.
* `GET /api/productos/reportes/` — Resumen general, agrupación por categoría y productos con stock bajo.

### Usuarios (protegidos con Bearer JWT)
* `GET /api/usuarios/` — Listado paginado (filtros opcionales: `search`, `is_active`).
* `POST /api/usuarios/` — Alta de usuario desde panel administrativo.
* `GET /api/usuarios/{id}/` — Consultar usuario por ID.
* `PUT /api/usuarios/{id}/` — Editar usuario.
* `PATCH /api/usuarios/{id}/` — Edición parcial.
* `PATCH /api/usuarios/{id}/toggle-estado/` — Activar o desactivar usuario sin eliminarlo.
* `DELETE /api/usuarios/{id}/` — Eliminar usuario.
* `GET /api/usuarios/me/` — Obtener datos del usuario autenticado.

## Guía de deploy a producción

### 1. Base de datos
Provisiona una instancia PostgreSQL administrada (por ejemplo en Render, Railway, Neon o AWS RDS) y obtén las credenciales de conexión (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`).

### 2. Backend (Django + Gunicorn)
1. Instala `gunicorn` (y agrega `gunicorn` a `requirements.txt` si la plataforma no lo incluye por defecto).
2. Configura las variables de entorno en el servidor productivo:
   * `DEBUG=False`
   * `SECRET_KEY=<clave-larga-aleatoria>`
   * `ALLOWED_HOSTS=<tu-dominio-backend.com>`
   * `CORS_ALLOWED_ORIGINS=https://<tu-dominio-frontend.com>`
   * Variables `DB_*` de tu PostgreSQL en la nube.
3. En el comando de build/release del servidor ejecuta:
   ```bash
   pip install -r requirements.txt
   python manage.py migrate
   ```
4. Inicia la aplicación con:
   ```bash
   gunicorn config.wsgi:application --bind 0.0.0.0:$PORT
   ```

### 3. Frontend (React + Vite)
1. Configura la variable de entorno en la plataforma de hosting (Vercel, Netlify o Cloudflare Pages):
   ```env
   VITE_API_URL=https://<tu-dominio-backend.com>/api
   ```
2. Ejecuta el build de producción:
   ```bash
   npm install
   npm run build
   ```
3. Publica la carpeta generada `frontend/dist/`.
4. Configura una regla de redirección SPA (`/* -> /index.html` con estado `200`) para que las rutas directas de React Router funcionen al recargar la página.

