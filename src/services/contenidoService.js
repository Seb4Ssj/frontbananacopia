import { gestionApi } from './gestionApi';

export const contenidoService = {
  async obtener() {
    const { data } = await gestionApi.get('/contenidos/');
    return data;
  },

  async actualizar(seccion, datos) {
    const { data } = await gestionApi.put(`/contenidos/${seccion}/`, datos);
    return data.data;
  },

  async obtenerTemaActivo() {
    const { data } = await gestionApi.get('/tema-activo/');
    return data.tema;
  },

  async actualizarTema(tema) {
    const { data } = await gestionApi.patch('/admin/tema/', { tema });
    return data.tema;
  },
};
