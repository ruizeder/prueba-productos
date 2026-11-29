# Plataforma de Administración de Catálogo de Productos

## Descripción general

Aplicación web desarrollada para administrar un catálogo de productos. Permite gestionar productos y usuarios, consultar información desde un panel principal y generar reportes de inventario.

El proyecto cuenta con un sistema de autenticación mediante JWT y una API REST desarrollada con Django REST Framework.

## Tecnologías utilizadas

### Frontend
- React
- TypeScript
- Vite
- React Router
- Axios
- Bootstrap 5

### Backend
- Python
- Django
- Django REST Framework
- Simple JWT
- django-cors-headers

### Base de datos
- PostgreSQL

## Estructura del proyecto
prueba-productos/
│
├── backend/
│   ├── accounts/
│   ├── products/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
│
└── README.md


## Requisitos previos
Antes de ejecutar el proyecto, es necesario contar con:
- Python 3.10 o superior.
- Node.js y npm.
- PostgreSQL.
- Visual Studio Code (recomendado).

## Instalación y configuración

### 1. Configurar el backend
Abrir una terminal de PowerShell y acceder a la carpeta del backend:
- cd backend

Crear el entorno virtual:
- python -m venv venv


Activar el entorno virtual:
- .\venv\Scripts\Activate.ps1


Instalar las dependencias:
- pip install -r requirements.txt


### 2. Configurar la base de datos

Crear una base de datos en PostgreSQL con el nombre:
- CREATE DATABASE catalogo_db;


Configurar las variables de entorno del backend en un archivo `.env`:

SECRET_KEY=tu_clave_secreta
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost

DB_NAME=catalogo_db
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:5173


Sustituir los valores de ejemplo por la configuración correspondiente al entorno local. No compartir el archivo `.env` ni subirlo al repositorio.

### 3. Ejecutar las migraciones

Desde la carpeta `backend`, ejecutar:
- python manage.py migrate

### 4. Iniciar el servidor backend
- python manage.py runserver


El backend estará disponible en:
http://127.0.0.1:8000/


### 5. Configurar el frontend

Abrir una segunda terminal de PowerShell y acceder a la carpeta del frontend:
- cd frontend

Instalar las dependencias:
- npm install

Crear un archivo `.env` dentro de la carpeta `frontend` con la siguiente variable:
VITE_API_URL=http://127.0.0.1:8000/api


### 6. Iniciar el servidor frontend
- npm run dev

La aplicación estará disponible en:
http://localhost:5173/


## Funcionalidades principales
### Autenticación
- Inicio de sesión mediante JWT.
- Registro de usuarios.
- Protección de rutas.
- Administración de sesión y cierre de sesión.

### Productos
- Registro de productos.
- Consulta del catálogo.
- Edición de información.
- Eliminación de productos.
- Control de precios, categorías, existencias y estados.

### Usuarios
- Registro y consulta de usuarios.
- Edición de información.
- Activación y desactivación de cuentas.
- Protección de la cuenta administrativa.

### Dashboard
- Consulta de indicadores generales.
- Accesos rápidos a las principales secciones.

### Reportes
- Productos agrupados por categoría.
- Consulta de inventario.
- Identificación de productos con bajo stock.
- Resumen de productos por estado.

## Construcción para producción
### Backend

Para desplegar el backend, se debe utilizar un servicio compatible con Django y PostgreSQL.

### Configurar las variables de entorno correspondientes al servidor:

- `SECRET_KEY`
- `DEBUG=False`
- `ALLOWED_HOSTS`
- `CORS_ALLOWED_ORIGINS`
- Variables de conexión a PostgreSQL.

Instalar las dependencias, ejecutar las migraciones y configurar el servidor de aplicación correspondiente.

### Frontend
El frontend puede desplegarse en servicios compatibles con aplicaciones Vite, como Vercel, Netlify o Cloudflare Pages.

Configurar la variable de entorno:

VITE_API_URL=https://tu-dominio-backend.com/api


Instalar dependencias y generar la versión de producción:
powershell
npm install
npm run build


Los archivos generados estarán disponibles en la carpeta `dist`.
Configurar el servicio de alojamiento para servir la aplicación y permitir la navegación entre sus rutas.

## Autor
Proyecto desarrollado como parte de una prueba técnica de desarrollo web Full Stack.
Ing. Ederlin Ruiz Angeles

