import {
  clearTokens,
  gestionApi,
  normalizarUsuario,
  setCachedUser,
  setTokens,
} from './gestionApi';

export const authService = {
  // Login JWT contra ms-gestion (/api/v1/auth/login/) + carga de perfil (/api/v1/auth/me/)
  async login(correo, contrasena) {
    const { data } = await gestionApi.post('/auth/login/', {
      username: correo.trim(),
      password: contrasena,
    });
    setTokens(data.access, data.refresh);
    try {
      return await this.me();
    } catch (err) {
      clearTokens();
      throw err;
    }
  },

  // Auto-registro público: siempre crea rol CLIENTE en estado Pendiente y envía correo de 24 h
  async registrar({ nombre, apellido, correo }) {
    const { data } = await gestionApi.post('/auth/registro/', {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      email: correo.trim(),
    });
    return {
      pendiente: true,
      mensaje: data.mensaje,
      usuario: normalizarUsuario(data.data),
    };
  },

  async me() {
    try {
      const { data } = await gestionApi.get('/auth/me/');
      const u = normalizarUsuario(data);
      setCachedUser(u);
      return u;
    } catch (err) {
      clearTokens();
      throw err;
    }
  },

  async logout() {
    clearTokens();
  },

  // RF-11: activación con enlace de un solo uso (vigencia 24 h)
  async activarCuenta(token, password, passwordConfirm) {
    const { data } = await gestionApi.post('/usuarios/activar/', {
      token,
      password,
      password_confirm: passwordConfirm,
    });
    return data;
  },
};
