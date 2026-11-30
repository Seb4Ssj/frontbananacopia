import { gestionApi, normalizarUsuario } from './gestionApi';

export const usersService = {
  async listar(state = '') {
    const params = state ? { state } : undefined;
    const { data } = await gestionApi.get('/usuarios/', { params });
    return data.map(normalizarUsuario);
  },

  // EC-36 / RF-11: crea usuario Pendiente y envía enlace de activación de 24 h por correo
  async crear({ nombre, apellido, correo, rol }) {
    const { data } = await gestionApi.post('/usuarios/', {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      email: correo.trim(),
      rol,
    });
    return {
      mensaje: data.mensaje,
      usuario: normalizarUsuario(data.data),
    };
  },

  // EC-37 / RF-13: edita nombre, apellido, email y rol (el backend protege al último admin)
  async editar(id, datos) {
    const payload = {
      nombre: datos.nombre.trim(),
      apellido: datos.apellido.trim(),
      email: datos.correo.trim(),
    };
    if (datos.rol) payload.rol = datos.rol;
    const { data } = await gestionApi.patch(`/usuarios/${id}/actualiza/`, payload);
    return normalizarUsuario(data.data);
  },

  // EC-37 / RF-14 y RF-15: bloquea e impide bloquearse a sí mismo o al último admin
  async bloquear(id) {
    const { data } = await gestionApi.post(`/usuarios/${id}/bloquea/`);
    return data;
  },

  // EC-37 / RF-14: desbloquea (vuelve a Activo o Pendiente según corresponda)
  async desbloquear(id) {
    const { data } = await gestionApi.post(`/usuarios/${id}/desbloquea/`);
    return data;
  },

  async reenviarActivacion(id) {
    const { data } = await gestionApi.post(`/usuarios/${id}/reenviar-activacion/`);
    return data;
  },

  // HU-05 / RF-12: importación masiva de usuarios desde archivo CSV (UTF-8, máx. 1 MB y 200 filas)
  async importarCsv(archivo) {
    const formData = new FormData();
    formData.append('archivo', archivo);
    const { data } = await gestionApi.post('/admin/usuarios/importar-csv/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
