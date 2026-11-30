import { ApiError } from './mockDb';
import { getAccessToken } from './gestionApi';

// ---------------------------------------------------------------------------
// Pagos reales (ms-comercio).
// ---------------------------------------------------------------------------
const API = import.meta.env.VITE_API_COMERCIO_URL || 'http://localhost:8001/api/v1';

// TEMPORAL: hasta que exista la orden real (rama de Bastián), el backend solo conoce SIM-001.
// Cuando haya checkout con orden real, este valor viene de la respuesta que crea la orden.
const ORDEN_PRUEBA = import.meta.env.VITE_ORDEN_PRUEBA || 'SIM-001';

// ms-comercio exige un JWT de ms-gestion. Se usa el token del login real (gestionApi);
// si no hay sesión real, se usa el token guardado a mano en 'uatech-jwt' (solo desarrollo).
const JWT_KEY = 'uatech-jwt';
export const getJwt = () => getAccessToken() || localStorage.getItem(JWT_KEY);
export const setJwt = (t) => localStorage.setItem(JWT_KEY, t);

async function pedir(ruta, opciones = {}) {
  const jwt = getJwt();
  if (!jwt) {
    throw new ApiError(401, 'No hay una sesión de pago activa. Inicia sesión nuevamente.');
  }
  let resp;
  try {
    resp = await fetch(`${API}${ruta}`, {
      ...opciones,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
    });
  } catch {
    throw new ApiError(0, 'No pudimos conectar con el servicio de pagos. Intenta nuevamente.');
  }
  const datos = await resp.json().catch(() => null);
  if (!resp.ok) {
    throw new ApiError(
      resp.status,
      datos?.message || datos?.detail || datos?.error || 'No pudimos procesar la solicitud.',
    );
  }
  return datos;
}

export const pagosService = {
  // Orden de pruebas (SIM-001 por defecto) hasta que exista el checkout con orden real.
  ordenPrueba: ORDEN_PRUEBA,

  // HU-13: devuelve { url, token } de Webpay. El correo se usa para el comprobante.
  iniciarWebpay(ordenId = ORDEN_PRUEBA, correo = '') {
    return pedir('/pagos/iniciar/', {
      method: 'POST',
      body: JSON.stringify({ orden_id: ordenId, cliente_email: correo }),
    });
  },

  // Webpay exige recibir el token por formulario POST (token_ws), no por enlace.
  irAWebpay(url, token) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = url;
    const campo = document.createElement('input');
    campo.type = 'hidden';
    campo.name = 'token_ws';
    campo.value = token;
    form.appendChild(campo);
    document.body.appendChild(form);
    form.submit();
  },

  // HU-15: datos reales de la orden pagada.
  obtenerResumen(ordenId) {
    return pedir(`/pagos/resumen/${encodeURIComponent(ordenId)}/`);
  },
};