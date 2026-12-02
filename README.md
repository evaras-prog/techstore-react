# TechStore

Tienda online de productos tecnológicos: **frontend en React** integrado con una API REST en
Spring Boot, para la Evaluación Parcial 3 de **DSY1104 Desarrollo Fullstack II** (Duoc UC).

Es la evolución de las evaluaciones anteriores: la primera versión estaba hecha con HTML, CSS y
JavaScript; la segunda migró a React; esta conecta la aplicación con el backend
([`techstore-backend`](https://github.com/evaras-prog/techstore-backend)), con autenticación JWT
y permisos por rol.

**Integrantes:** Esteban Varas · Víctor Cortez
**Docente:** Daniel Antonio Vega V.

## Funcionalidades

**Tienda**
- Inicio con carrusel, categorías, ofertas y productos destacados.
- Catálogo con búsqueda por texto y filtro por categoría, y detalle de cada producto.
- Vistas de categorías y ofertas, además de Nosotros, Blog (con detalle de artículos) y Contacto.
- Carrito de compras con cantidades, subtotales y persistencia.
- Registro e inicio de sesión contra la API.
- Checkout con datos del cliente, entrega (despacho o retiro), región y comuna.
- Pago simulado: una tarjeta que termina en `0000` se rechaza; cualquier otra se aprueba.

**Panel de administración** (`/admin`)

| Sección | Administrador | Vendedor |
|---|---|---|
| Productos | Crear, ver, editar y eliminar | Listado y detalle |
| Usuarios | Crear, ver, editar y eliminar | Sin acceso |
| Pedidos | Listado y detalle (solo lectura) | Listado y detalle |
| Estadísticas | Gráficos de ventas e inventario | Sin acceso |

El Vendedor solo ve el panel: la tienda lo redirige a `/admin/productos`.

## Estado de la integración

| Datos | Origen |
|---|---|
| Autenticación y sesión | API (`/auth`) |
| Productos y categorías | API (`/productos`, `/categorias`) |
| Carrito | `localStorage` del navegador |
| Compra y pedidos | API (`/boletas`): el checkout registra la compra y descuenta el stock |
| Estadísticas | API: inventario (`/productos`) y ventas (`/boletas`) |
| Usuarios del panel | API (`/usuarios`, solo Administrador) |

Para comprar hay que iniciar sesión (Cliente o Administrador). El total y los precios los calcula la API, que responde 409 si no hay stock suficiente.

## Tecnologías

| Herramienta | Uso |
|---|---|
| React 19 | Componentes, props, estado, efectos y hooks propios |
| React Router 7 | Navegación, rutas con parámetros y rutas protegidas |
| Bootstrap 5.3 | Diseño responsivo |
| Context API | Estado compartido de sesión y carrito |
| Fetch API | Comunicación con el backend |
| Vite 8 | Servidor de desarrollo y empaquetado |
| Vitest 5 + Testing Library + jsdom | Pruebas unitarias y de integración |
| V8 Coverage | Reporte de cobertura de código |
| ESLint | Análisis estático del código |

## Requisitos previos

- [Node.js](https://nodejs.org) (versión 20.19 o superior, o 22.12 o superior) y npm.
- El backend en ejecución en `http://localhost:8080` (ver su README).

## Instalación y ejecución

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

La dirección de la API se puede cambiar con la variable de entorno `VITE_API_URL`
(por defecto `http://localhost:8080/api/v1`).

## Autenticación y sesión

1. El login envía correo y contraseña a `POST /auth/login` y recibe un token JWT.
2. El token y los datos básicos del usuario se guardan en `localStorage`.
3. Cada petición protegida envía el header `Authorization: Bearer <token>`.
4. Al recargar la página se llama a `POST /auth/refresh`: si el token sigue vigente se renueva;
   si no, la sesión se cierra.

## Scripts disponibles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión de producción |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Ejecuta todas las pruebas una vez |
| `npm run test:watch` | Ejecuta las pruebas en modo observador |
| `npm run coverage` | Ejecuta las pruebas y genera el reporte de cobertura |

## Pruebas y cobertura

Resultado de la última ejecución completa:

- **55 archivos de prueba y 254 pruebas, todas aprobadas.**
- **Cobertura global:** 99,32 % en sentencias, 96,39 % en ramas, 100 % en funciones y
  99,27 % en líneas.
- El umbral mínimo está configurado en **90 %** para las cuatro métricas en `vite.config.js`;
  si la cobertura baja de ese valor, `npm run coverage` falla.

Las pruebas reemplazan `fetch` por respuestas simuladas, así que no necesitan el backend.
El reporte en HTML se genera en `coverage/index.html` y no se incluye en el repositorio.
Cada archivo de prueba (`*.test.js` y `*.test.jsx`) está junto al archivo que prueba.

## Estructura del proyecto

```
src/
├── App.jsx            Rutas de la aplicación
├── components/        Componentes reutilizables y control de acceso
│                      (ProtectedRoute, RutaTienda, Navbar, ProductCard...)
├── pages/             Una página por ruta
│   └── admin/         Pantallas del panel (productos, usuarios, pedidos y estadísticas)
├── context/           AuthContext (sesión) y CarritoContext (carrito)
├── hooks/             useProductos (carga del catálogo)
├── data/              Cliente de la API, servicios, validaciones y datos
├── testUtils.js       Ayudas para simular la API en las pruebas
└── setupTests.js      Configuración de las pruebas
```

## Rutas principales

| Ruta | Vista | Acceso |
|---|---|---|
| `/` | Inicio | Visitante, Cliente, Administrador |
| `/productos` · `/producto/:codigo` | Catálogo y detalle | Visitante, Cliente, Administrador |
| `/categorias` · `/ofertas` | Categorías y ofertas | Visitante, Cliente, Administrador |
| `/carrito` · `/checkout` | Compra | Visitante, Cliente, Administrador |
| `/compra-exitosa` · `/pago-fallido` | Resultado del pago | Visitante, Cliente, Administrador |
| `/nosotros` · `/blog` · `/blog/:id` · `/contacto` | Informativas | Visitante, Cliente, Administrador |
| `/login` · `/registro` | Sesión | Visitante |
| `/admin/productos` · `/admin/productos/:codigo` | Productos | Administrador, Vendedor |
| `/admin/pedidos` · `/admin/pedidos/:id` | Pedidos | Administrador, Vendedor |
| `/admin/usuarios` | Usuarios | Administrador |
| `/admin/estadisticas` | Estadísticas | Administrador |

## Usuarios de demostración

Los crea el backend al iniciar (`DataInitializer`). Son credenciales ficticias.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@techstore.cl` | `admin123` |
| Vendedor | `vendedor@techstore.cl` | `vendedor123` |
| Cliente | Se crea desde `/registro` | La elegida al registrarse |

Para probar el pago simulado, usa una tarjeta que **no** termine en `0000` para que se
apruebe (por ejemplo `4111 1111 1111 1234`), y una que termine en `0000` para que se rechace.

## Flujo de trabajo en equipo

La rama `main` recibe los cambios mediante Pull Requests desde ramas de trabajo
(`feature/...`).

## Limitaciones

- La boleta de la API guarda solo comprador, fecha, total y productos: no hay estado de pedido ni eliminación, y los datos de entrega se muestran solo al terminar la compra.
- Un cliente no puede consultar sus compras pasadas: la API solo permite listarlas al Administrador y al Vendedor.
- Un administrador que cambia su propio correo debe volver a iniciar sesión: el token identifica al usuario por su correo.
- El pago es una simulación y no procesa información financiera.
- El correo con el comprobante de compra es solo un mensaje en pantalla; no se envía.
- El token se guarda en `localStorage`; en producción convendría una cookie `HttpOnly`.

## Mejoras futuras

- Agregar a la API el estado del pedido, los datos de entrega y las compras de cada cliente.
- Validar el stock al agregar productos al carrito.
- Calcular las estadísticas en la API en lugar de en el navegador.
