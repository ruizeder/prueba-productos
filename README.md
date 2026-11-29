# Catálogo de Productos — Plataforma Full Stack
Aplicación web para la administración de un catálogo de productos, gestión de usuarios, panel de resumen y reportes de inventario, construida con Django REST Framework, PostgreSQL, React, TypeScript y Bootstrap.

Las respuestas a las preguntas teóricas de la prueba se encuentran en [RESPUESTAS.md](./RESPUESTAS.md).

## Tecnologías utilizadas

* **Backend:** Python, Django, Django REST Framework, SimpleJWT (`djangorestframework-simplejwt`), `django-cors-headers`, `psycopg2-binary`, `python-dotenv`.
* **Base de datos:** PostgreSQL.
* **Frontend:** React, TypeScript, Vite, React Router (`react-router-dom`), Axios, Bootstrap 5.

## Estructura del proyecto

```text
.
├── backend/
│   ├── accounts/
│   │   ├── migrations/
│   │   ├── admin.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   └── views.py
│   ├── config/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── products/
│   │   ├── migrations/
│   │   │   └── 0001_initial.py
│   │   ├── admin.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   └── views.py
│   ├── .env.example
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── auth.ts
│   │   │   ├── client.ts
│   │   │   ├── products.ts
│   │   │   └── users.ts
│   │   ├── components/
│   │   │   ├── Layout.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── context/
│   │   │   ├── AuthContext.tsx
│   │   │   └── authContext.ts
│   │   ├── pages/
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── ProductsPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── ReportsPage.tsx
│   │   │   └── UsersPage.tsx
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   └── formatters.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
├── README.md
└── RESPUESTAS.md
```

## Funcionalidades implementadas

* **Autenticación y seguridad JWT:** registro público de usuarios, inicio de sesión con emisión de tokens `access` (60 minutos) y `refresh` (1 día), renovación automática de token en peticiones `401`, validación de sesión activa al recargar, cierre de sesión y redirección a `/login` cuando no hay sesión o el token expiró.
* **Rutas protegidas:** el acceso a `/dashboard`, `/productos`, `/usuarios` y `/reportes` requiere sesión autenticada; todos los endpoints administrativos exigen encabezado `Authorization: Bearer <token>`.
* **Dashboard administrativo:** muestra el total de productos registrados (activos e inactivos), total de usuarios, unidades en stock, valor total del inventario en MXN y accesos rápidos a cada módulo.
* **CRUD de productos:** listado paginado (10 registros por página), búsqueda por nombre o categoría, filtro por estado (`activo` / `inactivo`), precios formateados en moneda MXN (`$ 1,250.00`), formulario modal con validaciones (`precio > 0`, `stock >= 0`, campos requeridos) y modal de confirmación antes de eliminar.
* **Administración de usuarios:** listado paginado, búsqueda y filtro por estado, alta, edición (con contraseña opcional al editar), activación/desactivación sin eliminar (`is_active`), eliminación con confirmación, bloqueo de inicio de sesión para usuarios desactivados (`401`) y protección para impedir que el usuario en sesión se desactive o elimine a sí mismo (`400`).
* **Reportes:** vista con métricas generales por estado y existencias, tabla de productos agrupados por categoría (cantidad, activos/inactivos, stock total y valor de inventario en MXN) y listado de productos activos con stock bajo (`<= 5` unidades).

## Requisitos previos

* Python 3.10 o superior
* Node.js 18 o superior y `npm`
* PostgreSQL en ejecución

## Configuración de variables de entorno

Ningún archivo `.env` con credenciales reales está incluido en el repositorio. Antes de ejecutar el proyecto, crea los archivos `.env` a partir de las plantillas `.env.example`.

### Backend (`backend/.env`)

Toma como referencia `backend/.env.example`:

```env
SECRET_KEY=cambia-esta-clave-secreta-en-produccion
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=catalogo_db
DB_USER=postgres
DB_PASSWORD=tu_password_postgres
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### Frontend (`frontend/.env`)

Toma como referencia `frontend/.env.example`:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

## Instalación y ejecución en local (Windows / PowerShell)

### 1. Crear la base de datos en PostgreSQL

Desde **SQL Shell (psql)** o **pgAdmin**, crea la base de datos configurada en `DB_NAME`:

```sql
CREATE DATABASE catalogo_db;
```

### 2. Instalar y ejecutar el Backend

En una terminal ubicada en `backend/`:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Crea `backend/.env` con tus datos locales de PostgreSQL y ejecuta las migraciones y el servidor:

```powershell
python manage.py migrate
python manage.py runserver
```

La API quedará disponible en `http://127.0.0.1:8000/api/`.

### 3. Instalar y ejecutar el Frontend

En una segunda terminal ubicada en `frontend/`:

```powershell
npm install
```

Crea `frontend/.env` con la variable `VITE_API_URL` apuntando a tu backend y levanta el servidor de desarrollo:

```powershell
npm run dev
```

La aplicación abrirá en `http://localhost:5173/`. Desde ahí puedes registrar un usuario nuevo en `/register` o iniciar sesión en `/login`.

### Verificación de calidad del código

En `backend/` (con `(venv)` activo):

```powershell
python manage.py check
python manage.py makemigrations --check --dry-run
```

En `frontend/`:

```powershell
npm run lint
npm run build
```

## Endpoints de la API REST

### Autenticación (públicos)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register/` | Registro de usuario nuevo. |
| `POST` | `/api/auth/login/` | Autenticación; devuelve `access`, `refresh` y `user`. |
| `POST` | `/api/auth/refresh/` | Renueva el token `access` usando `refresh`. |

### Productos (requieren JWT)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/productos/` | Listado paginado. Soporta `?page=`, `?search=`, `?estado=`, `?categoria=`. |
| `POST` | `/api/productos/` | Crea un producto nuevo validando campos, `precio > 0` y `stock >= 0`. |
| `GET` | `/api/productos/{id}/` | Consulta el detalle de un producto. |
| `PUT` | `/api/productos/{id}/` | Actualización completa de un producto. |
| `PATCH` | `/api/productos/{id}/` | Actualización parcial de un producto. |
| `DELETE` | `/api/productos/{id}/` | Elimina un producto. |
| `GET` | `/api/productos/reportes/` | Devuelve `resumen`, `por_categoria` y `stock_bajo`. |

### Usuarios (requieren JWT)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/usuarios/` | Listado paginado. Soporta `?page=`, `?search=`, `?is_active=`. |
| `POST` | `/api/usuarios/` | Crea un usuario desde el módulo administrativo. |
| `GET` | `/api/usuarios/{id}/` | Consulta el detalle de un usuario. |
| `PUT` | `/api/usuarios/{id}/` | Actualización completa de un usuario (contraseña opcional). |
| `PATCH` | `/api/usuarios/{id}/` | Actualización parcial de un usuario. |
| `PATCH` | `/api/usuarios/{id}/toggle-estado/` | Activa o desactiva un usuario sin eliminarlo. |
| `DELETE` | `/api/usuarios/{id}/` | Elimina un usuario. |
| `GET` | `/api/usuarios/me/` | Devuelve los datos del usuario autenticado. |

## Consideraciones para despliegue a producción

El proyecto está preparado para configurarse por entorno sin modificar el código fuente:

1. **Base de datos:** crear la base de datos en la instancia PostgreSQL de producción y asignar `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` y `DB_PORT` en el entorno del servidor.
2. **Backend Django:** configurar `DEBUG=False`, definir una `SECRET_KEY` segura, incluir el dominio del servidor en `ALLOWED_HOSTS` y el dominio del frontend en `CORS_ALLOWED_ORIGINS`. Ejecutar `pip install -r requirements.txt`, aplicar `python manage.py migrate` y servir la aplicación WSGI mediante `config.wsgi:application`.
3. **Frontend React:** definir `VITE_API_URL` con la URL pública de la API (por ejemplo `https://api.tudominio.com/api`) antes de ejecutar `npm run build` para generar los archivos estáticos en `frontend/dist/`, configurando el servidor web para redirigir las rutas de la SPA hacia `index.html`.