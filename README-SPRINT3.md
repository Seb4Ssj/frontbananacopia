# UAtech Frontend – avance hasta Sprint 3 (backend simulado)

## Cómo correr
```
cd dwebs01FrontBananaScript
npm install
npm run dev        # http://localhost:5173
```

## Cuentas de prueba (solo simulación)
| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@uatech.cl | Admin123! |
| Cliente | cliente@uatech.cl | Cliente123! |
| Cliente bloqueado | bloqueado@uatech.cl | Cliente123! |

Para reiniciar los datos: Admin → Resumen → "Restablecer datos de prueba"
(o `localStorage.clear()` en la consola del navegador).

## Cómo está organizado el backend simulado
`src/services/` imita las APIs que vendrán:
- `authService`, `usersService`, `contenidoService` → futuro servicio **Gestión** (PostgreSQL, `VITE_API_GESTION_URL`).
- `productosService` → futuro servicio **Catálogo e Inventario** (MongoDB, `VITE_API_CATALOGO_URL`).
- `mockDb.js` guarda todo en localStorage y trae `authorize()`, que verifica sesión, estado y rol en **cada** operación (como hará el backend real; ocultar botones no basta).

Al conectar el backend, solo se reescriben estos archivos con `axios`; las páginas siguen igual
(los errores usan `ApiError {status, message, fields}`).

## Qué cubre (Sprint 3 + inicio de S4)
- Registro (solo crea CLIENTE), login, logout con sesión invalidada, retorno al carrito.
- Roles: admin no compra ni ve carrito; cliente no entra a /admin; bloqueado no inicia sesión y su sesión previa deja de funcionar.
- Usuarios (admin): crear con enlace de activación (un solo uso, 24 h), editar otros, bloquear/desbloquear, sin autobloqueo ni bloquear al último admin activo.
- Productos (admin): crear/editar (precio > 0, stock ≥ 0, 4–6 imágenes), activar/desactivar, ajustar stock con historial y sin bajar del reservado.
- Contenidos (admin): inicio, quiénes somos y contacto editables con validación.
- Catálogo público paginado (máx. 50), detalle con galería, agotados, 404.

## Pendiente (sprints siguientes)
Importación CSV (S5), combinación de carrito al login y recálculo en backend (S5),
checkout/reservas/pago (S6–S7), formulario de contacto con validaciones y mensajes (S4),
temas administrables desde el panel (S4).
