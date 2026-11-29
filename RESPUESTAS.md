# Respuestas Técnicas

### 1. ¿Cuál es la diferencia entre props y state?
Las `props` son datos que un componente recibe de otro componente, normalmente de su padre. Se utilizan para pasar información y no se modifican directamente desde el componente que las recibe.

En cambio, el `state` es información que el propio componente puede manejar y modificar. Por ejemplo, cuando un usuario escribe en un formulario o se carga información de una API, el estado puede cambiar y React actualiza la pantalla.

### 2. ¿Para qué sirve el hook useEffect y qué es su arreglo de dependencias? Da un ejemplo de un useEffect que se ejecute solo una vez al montar el componente.

`useEffect` sirve para ejecutar tareas que no forman parte directamente del renderizado, como consultar una API, trabajar con eventos o cargar información.

El arreglo de dependencias indica cuándo debe ejecutarse nuevamente. Si se deja vacío (`[]`), el efecto se ejecuta al montar el componente.

Ejemplo:
```tsx
useEffect(() => {
  fetch('/api/productos/')
    .then((res) => res.json())
    .then((data) => console.log(data));
}, []);
```

### 3. En una lista renderizada con .map(), ¿por qué es importante la prop key?
La propiedad `key` sirve para que React pueda identificar cada elemento de una lista. Así puede reconocer si un elemento se agregó, cambió o se eliminó cuando la información se actualiza.

Lo recomendable es utilizar un identificador único, como `producto.id`, en lugar de la posición del elemento en el arreglo.

### 4. ¿Qué diferencia hay entre un componente controlado y uno no controlado al manejar formularios?
Un componente controlado es aquel cuyo valor se maneja desde React mediante `useState`. Cada vez que el usuario escribe, se actualiza el estado.
En uno no controlado, el valor se mantiene directamente en el DOM y se puede consultar mediante `useRef` o `FormData` cuando se necesita enviar el formulario.

La principal diferencia es dónde se administra el valor del campo: en React o directamente en el DOM.

## Django / DRF

### 5. En Django REST Framework, explica con tus palabras qué hace un Serializer y qué hace un ViewSet.
Un `Serializer` se encarga de convertir los datos de Django a un formato que pueda utilizar el frontend, como JSON. También revisa que los datos que recibe la API sean válidos antes de guardarlos.

Un `ViewSet` permite organizar las operaciones de un recurso en una sola clase. Por ejemplo, para los productos permite consultar, registrar, actualizar y eliminar información sin tener que crear una vista diferente para cada operación.

### 6. ¿Qué es una migración en Django y por qué no editamos la base de datos a mano?
Una migración es la forma en que Django registra y aplica los cambios que hacemos en los modelos. Por ejemplo, cuando agregamos un campo nuevo a una tabla, Django genera una migración para actualizar la estructura de la base de datos.

Es mejor hacerlo de esta manera porque los cambios quedan registrados y se pueden aplicar en otros equipos o servidores sin tener que modificar las tablas manualmente.

### 7. ¿Cuál es la diferencia entre los métodos HTTP PUT y PATCH?
La diferencia está en la cantidad de información que se envía para actualizar un registro.

`PUT` se utiliza para actualizar un recurso completo, mientras que `PATCH` permite modificar solamente algunos campos.

Por ejemplo, si solo quiero cambiar el stock de un producto, puedo utilizar `PATCH` sin tener que enviar nuevamente todos sus datos.

## Autenticación / JWT

### 8. Explica a grandes rasgos cómo funciona la autenticación con JWT: qué recibe el cliente al iniciar sesión, dónde lo guarda y cómo lo usa en las siguientes peticiones. ¿Por qué no conviene guardar información sensible dentro del token?

Cuando un usuario inicia sesión correctamente, el servidor devuelve un token de acceso y uno de refresco. El frontend guarda esos tokens y utiliza el token de acceso para realizar peticiones a las rutas que requieren autenticación.

En cada petición protegida, el token se envía en el encabezado `Authorization: Bearer <token>`.

No es recomendable guardar contraseñas ni información sensible dentro de un JWT porque su contenido está codificado, pero no cifrado. Esto significa que alguien que tenga acceso al token puede leer su información.

## PostgreSQL / SQL

### 9. Consulta SQL por categoría (solo productos activos, ordenada de mayor a menor cantidad)

```sql
SELECT
    categoria,
    COUNT(*) AS cantidad_productos,
    SUM(stock) AS suma_stock
FROM producto
WHERE estado = 'activo'
GROUP BY categoria
ORDER BY cantidad_productos DESC;
```

Esta consulta obtiene los productos activos, los agrupa por categoría, cuenta cuántos hay en cada una y suma sus existencias. Finalmente, ordena los resultados de mayor a menor según la cantidad de productos.

### 10. ¿Qué es un índice en una base de datos y por qué NO conviene ponerle índice a todas las columnas?
Un índice sirve para encontrar información más rápido en una tabla, especialmente cuando se realizan búsquedas o filtros sobre determinadas columnas.

Sin embargo, no conviene agregar índices a todas las columnas porque ocupan espacio y también hacen que algunas operaciones, como insertar o actualizar registros, tarden más, ya que los índices también deben actualizarse.


## Integración / general


### 11. ¿Cómo se comunica un frontend de React con una API REST? Qué es CORS y por qué aparece entre localhost:5173 y localhost:8000.
React se comunica con una API REST mediante peticiones HTTP, utilizando herramientas como `fetch` o `axios`. A través de ellas puede enviar y recibir información, normalmente en formato JSON.

CORS es una medida de seguridad del navegador que controla qué sitios pueden comunicarse con un servidor. En este proyecto aparece porque el frontend funciona en `localhost:5173` y el backend en `localhost:8000`. Aunque ambos están en la misma computadora, tienen puertos diferentes, por lo que Django debe permitir las peticiones del frontend.