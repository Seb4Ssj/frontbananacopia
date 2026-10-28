import {
  ApiError, delay, openDb, saveDb, newId, hashPassword, authorize, usuarioPublico,
  getToken, setToken, clearToken,
} from './mockDb';
import {
  normalizarCorreo, validarCorreo, validarPassword, validarTexto, lanzarSiHayErrores,
} from './validators';

const crearSesion = (db, user) => {
  const token = newId();
  db.sessions[token] = user.id;
  saveDb(db);
  setToken(token);
};

export const authService = {
  // RF-08
  async login(correo, contrasena) {
    await delay();
    const db = await openDb();
    const email = normalizarCorreo(correo);
    const user = db.users.find((u) => u.correo === email);
    const hash = user?.passwordHash ? await hashPassword(user.id, String(contrasena ?? '')) : null;
    // Mensaje genérico: no revela si el correo existe ni detalles internos.
    if (!user || !hash || hash !== user.passwordHash) {
      if (user && !user.passwordHash) throw new ApiError(403, 'Tu cuenta está pendiente de activación. Usa el enlace que te enviaron.');
      throw new ApiError(401, 'Correo o contraseña incorrectos.');
    }
    if (user.estado === 'BLOQUEADO') throw new ApiError(403, 'Tu cuenta está bloqueada. Contacta al administrador.');
    if (user.estado !== 'ACTIVO') throw new ApiError(403, 'Tu cuenta está pendiente de activación.');
    crearSesion(db, user);
    return usuarioPublico(user);
  },

  // RF-07: el registro público SOLO crea clientes; cualquier campo "rol" se ignora.
  async registrar({ nombre, apellido, correo, contrasena }) {
    await delay();
    const db = await openDb();
    const errores = {};
    const eN = validarTexto(nombre, { min: 2, max: 60 }); if (eN) errores.nombre = eN;
    const eA = validarTexto(apellido, { min: 2, max: 60 }); if (eA) errores.apellido = eA;
    const eC = validarCorreo(correo); if (eC) errores.correo = eC;
    const eP = validarPassword(contrasena); if (eP) errores.contrasena = eP;
    lanzarSiHayErrores(errores);
    const email = normalizarCorreo(correo);
    if (db.users.some((u) => u.correo === email)) {
      throw new ApiError(409, 'No se pudo crear la cuenta.', { correo: 'Ya existe una cuenta con este correo.' });
    }
    const id = newId();
    const user = {
      id, nombre: nombre.trim(), apellido: apellido.trim(), correo: email,
      rol: 'CLIENTE', estado: 'ACTIVO',
      passwordHash: await hashPassword(id, contrasena),
      creadoEn: new Date().toISOString(),
    };
    db.users.push(user);
    crearSesion(db, user);
    return usuarioPublico(user);
  },

  // Restaura la sesión validándola en "backend" (rol y estado vigentes).
  async me() {
    await delay(60);
    const db = await openDb();
    try {
      return usuarioPublico(authorize(db));
    } catch (e) {
      clearToken();
      throw e;
    }
  },

  // RF-09: invalida la sesión en el servidor, no solo en el navegador.
  async logout() {
    const db = await openDb();
    const token = getToken();
    if (token) { delete db.sessions[token]; saveDb(db); }
    clearToken();
  },

  // RF-11: activación con enlace de un solo uso, vigencia 24 h.
  async verificarActivacion(token) {
    await delay(80);
    const db = await openDb();
    const a = db.activaciones[token];
    if (!a || a.usado || a.expira < Date.now()) throw new ApiError(410, 'El enlace es inválido, ya fue usado o venció.');
    const u = db.users.find((x) => x.id === a.userId);
    return { correo: u?.correo };
  },

  async activarCuenta(token, contrasena) {
    await delay();
    const db = await openDb();
    const a = db.activaciones[token];
    if (!a || a.usado || a.expira < Date.now()) throw new ApiError(410, 'El enlace es inválido, ya fue usado o venció.');
    const eP = validarPassword(contrasena);
    lanzarSiHayErrores(eP ? { contrasena: eP } : {});
    const user = db.users.find((x) => x.id === a.userId);
    user.passwordHash = await hashPassword(user.id, contrasena);
    if (user.estado === 'PENDIENTE') user.estado = 'ACTIVO'; // si está bloqueada, sigue bloqueada
    a.usado = true;
    saveDb(db);
    return true;
  },
};
