import { ApiError, delay, openDb, saveDb, newId, authorize, usuarioPublico } from './mockDb';
import {
  normalizarCorreo, validarCorreo, validarTexto, lanzarSiHayErrores,
} from './validators';

const buscar = (db, id) => {
  const u = db.users.find((x) => x.id === id);
  if (!u) throw new ApiError(404, 'Usuario no encontrado.'); // CC-04
  return u;
};
const adminsActivos = (db) => db.users.filter((u) => u.rol === 'ADMIN' && u.estado === 'ACTIVO');

export const usersService = {
  async listar() {
    await delay();
    const db = await openDb();
    authorize(db, ['ADMIN']);
    return db.users.map(usuarioPublico);
  },

  // RF-11
  async crear({ nombre, apellido, correo, rol }) {
    await delay();
    const db = await openDb();
    authorize(db, ['ADMIN']);
    const errores = {};
    const eN = validarTexto(nombre, { min: 2, max: 60 }); if (eN) errores.nombre = eN;
    const eA = validarTexto(apellido, { min: 2, max: 60 }); if (eA) errores.apellido = eA;
    const eC = validarCorreo(correo); if (eC) errores.correo = eC;
    if (!['CLIENTE', 'ADMIN'].includes(rol)) errores.rol = 'Rol no permitido.';
    lanzarSiHayErrores(errores);
    const email = normalizarCorreo(correo);
    if (db.users.some((u) => u.correo === email)) {
      throw new ApiError(409, 'No se pudo crear el usuario.', { correo: 'Ya existe un usuario con este correo.' });
    }
    const user = {
      id: newId(), nombre: nombre.trim(), apellido: apellido.trim(), correo: email,
      rol, estado: 'PENDIENTE', passwordHash: null, creadoEn: new Date().toISOString(),
    };
    db.users.push(user);
    const token = newId();
    db.activaciones[token] = { userId: user.id, expira: Date.now() + 24 * 60 * 60 * 1000, usado: false };
    saveDb(db);
    return { usuario: usuarioPublico(user), enlaceActivacion: `${window.location.origin}/activar/${token}` };
  },

  // RF-13: solo nombre, apellido y correo; nunca la propia cuenta; el rol no cambia.
  async editar(id, datos) {
    await delay();
    const db = await openDb();
    const actor = authorize(db, ['ADMIN']);
    const u = buscar(db, id);
    if (u.id === actor.id) throw new ApiError(403, 'No puedes editar tu propia cuenta desde este módulo.');
    const errores = {};
    const eN = validarTexto(datos.nombre, { min: 2, max: 60 }); if (eN) errores.nombre = eN;
    const eA = validarTexto(datos.apellido, { min: 2, max: 60 }); if (eA) errores.apellido = eA;
    const eC = validarCorreo(datos.correo); if (eC) errores.correo = eC;
    lanzarSiHayErrores(errores);
    const email = normalizarCorreo(datos.correo);
    if (db.users.some((x) => x.correo === email && x.id !== u.id)) {
      throw new ApiError(409, 'No se pudo guardar.', { correo: 'Ya existe un usuario con este correo.' });
    }
    u.nombre = datos.nombre.trim(); u.apellido = datos.apellido.trim(); u.correo = email;
    saveDb(db);
    return usuarioPublico(u);
  },

  // RF-14
  async bloquear(id) {
    await delay();
    const db = await openDb();
    const actor = authorize(db, ['ADMIN']);
    const u = buscar(db, id);
    if (u.id === actor.id) throw new ApiError(409, 'No puedes bloquear tu propia cuenta.');
    if (u.rol === 'ADMIN' && u.estado === 'ACTIVO' && adminsActivos(db).length <= 1) {
      throw new ApiError(409, 'No se puede bloquear al último administrador activo.');
    }
    u.estado = 'BLOQUEADO';
    // El bloqueo corta también las sesiones existentes.
    Object.keys(db.sessions).forEach((t) => { if (db.sessions[t] === u.id) delete db.sessions[t]; });
    saveDb(db);
    return usuarioPublico(u);
  },

  // RF-15: no cambia rol ni historial; una cuenta sin activar sigue PENDIENTE.
  async desbloquear(id) {
    await delay();
    const db = await openDb();
    authorize(db, ['ADMIN']);
    const u = buscar(db, id);
    if (u.estado !== 'BLOQUEADO') throw new ApiError(409, 'El usuario no está bloqueado.');
    u.estado = u.passwordHash ? 'ACTIVO' : 'PENDIENTE';
    saveDb(db);
    return usuarioPublico(u);
  },
};
