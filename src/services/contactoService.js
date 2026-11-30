import { gestionApi } from './gestionApi';

// HU-07 / RF-05: envío público de mensaje de contacto (POST /api/v1/contacto/)
export async function enviarMensajeContacto({ nombre, correo, asunto = '', mensaje }) {
  const payload = {
    nombre: (nombre || '').trim(),
    correo: (correo || '').trim(),
    mensaje: (mensaje || '').trim(),
  };
  if (asunto && asunto.trim()) {
    payload.asunto = asunto.trim();
  }
  const { data } = await gestionApi.post('/contacto/', payload);
  return data;
}

// HU-07 / RF-06: listado administrativo de mensajes (GET /api/v1/admin/contacto/)
export async function listarMensajesContacto() {
  const { data } = await gestionApi.get('/admin/contacto/');
  return data;
}

export const contactoService = {
  enviarMensajeContacto,
  listarMensajesContacto,
};
