// ---------------------------------------------------------------------------
// BACKEND SIMULADO (Sprint 3)
// Persiste en localStorage y expone la misma "forma" que tendrán las APIs de
// Gestión (PostgreSQL) y Catálogo (MongoDB). Cuando exista el backend real, solo
// hay que reemplazar los archivos de /services por llamadas axios usando
// VITE_API_GESTION_URL y VITE_API_CATALOGO_URL; las páginas no cambian.
// ---------------------------------------------------------------------------

const DB_KEY = 'uatech-mockdb-v1';
const SESSION_KEY = 'uatech-session';

import { getCachedUser } from './gestionApi';

export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields; // errores por campo (CC-03)
  }
}

export const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));

// Solo para la simulación: el backend real usará los hashers de Django.
// RNF-12: nunca se guarda la contraseña en texto plano.
export async function hashPassword(salt, password) {
  const data = new TextEncoder().encode(`uatech:${salt}:${password}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const newId = () => crypto.randomUUID();

// ---- Sesión (equivale al token/cookie que enviaría axios) ------------------
export const getToken = () => localStorage.getItem(SESSION_KEY);
export const setToken = (t) => localStorage.setItem(SESSION_KEY, t);
export const clearToken = () => localStorage.removeItem(SESSION_KEY);

// ---- Persistencia -----------------------------------------------------------
export function saveDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function resetDb() {
  localStorage.removeItem(DB_KEY);
  clearToken();
}

const img = (texto) => `https://placehold.co/600x400/e3f2fd/084298?text=${encodeURIComponent(texto)}`;
const galeria = (n) => [n, `${n} Frontal`, `${n} Detalle`, `${n} Empaque`].map(img);

async function crearSeed() {
  const mk = async (nombre, apellido, correo, rol, pass, estado = 'ACTIVO') => {
    const id = newId();
    return {
      id, nombre, apellido, correo, rol, estado,
      passwordHash: pass ? await hashPassword(id, pass) : null,
      creadoEn: new Date().toISOString(),
    };
  };
  const now = new Date().toISOString();
  const prod = (id, nombre, descripcion, precio, stock, reservado = 0) => ({
    id, nombre, descripcion, precio, moneda: 'CLP',
    stock_fisico: stock, stock_reservado: reservado,
    imagenes: galeria(nombre), activo: true, creado_en: now, actualizado_en: now,
  });

  return {
    users: [
      await mk('Admin', 'UAtech', 'admin@uatech.cl', 'ADMIN', 'Admin123!'),
      await mk('Camila', 'Rojas', 'cliente@uatech.cl', 'CLIENTE', 'Cliente123!'),
      await mk('Pedro', 'Soto', 'bloqueado@uatech.cl', 'CLIENTE', 'Cliente123!', 'BLOQUEADO'),
    ],
    sessions: {},
    activaciones: {},
    productos: [
      prod('prod-001', 'Microcontrolador ESP32', 'Potente microcontrolador con WiFi y Bluetooth integrado, ideal para proyectos de IoT, robótica y automatización. Compatible con Arduino IDE y MicroPython.', 6500, 15),
      prod('prod-002', 'Sensor de Humedad DHT11', 'Sensor digital de temperatura y humedad relativa, económico y fácil de integrar con Arduino, ESP32 y Raspberry Pi.', 2000, 50),
      prod('prod-003', 'Motor Paso a Paso NEMA 17', 'Motor paso a paso de alto torque para impresoras 3D, CNC y proyectos de movimiento de precisión.', 12000, 0),
      prod('prod-004', 'Raspberry Pi 4 Model B', 'Computador de placa única con procesador quad-core, ideal para servidores, domótica y aprendizaje.', 85000, 3, 1),
    ],
    movimientos: [],
    contenido: {
      inicio: {
        heroTitulo: 'Componentes tecnológicos para tus proyectos',
        heroTexto: 'Microcontroladores, sensores y hardware para estudiantes, desarrolladores y entusiastas. Compra rápido y seguro.',
        bannerImagen: 'https://placehold.co/1200x400/0a58ca/ffffff?text=UAtech',
        ctaTexto: 'Ver catálogo',
        ctaEnlace: '/catalogo',
        promoTexto: 'Envíos a todo Chile · Soporte técnico incluido',
      },
      quienes: {
        titulo: 'Sobre UAtech',
        intro: 'Somos un equipo de estudiantes de Ingeniería Civil Informática apasionados por el desarrollo de software, la robótica y los sistemas integrados.',
        mision: 'Facilitar el acceso a componentes tecnológicos, microcontroladores y sensores de alta calidad para estudiantes, desarrolladores y entusiastas del hardware, entregando una experiencia de compra rápida y confiable.',
        vision: 'Convertirnos en la plataforma de comercio electrónico líder a nivel nacional para insumos de IoT y automatización, destacando por nuestra excelencia técnica, código limpio y soporte excepcional.',
      },
      contacto: {
        intro: '¿Dudas sobre un componente o tu pedido? Escríbenos y te responderemos a la brevedad.',
        direccion: 'Sede Providencia, Santiago',
        correo: 'soporte@uatech.cl',
        telefono: '+56 9 1234 5678',
      },
    },
  };
}

let seedPromise = null;
export async function openDb() {
  const raw = localStorage.getItem(DB_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* datos corruptos: se re-siembra */ }
  }
  if (!seedPromise) {
    seedPromise = crearSeed().then((db) => {
      if (!localStorage.getItem(DB_KEY)) saveDb(db);
      seedPromise = null;
      return JSON.parse(localStorage.getItem(DB_KEY));
    });
  }
  return seedPromise;
}

// ---- Autorización en "backend" (RF-10, CC-01/CC-02) ------------------------
// Se ejecuta en CADA operación protegida: verifica sesión, estado y rol.
// Si hay sesión real de ms-gestion (JWT), se usa ese usuario ya validado por /auth/me/.
export function authorize(db, roles) {
  const real = getCachedUser();
  if (real) {
    if (real.estado !== 'ACTIVO') throw new ApiError(403, 'Tu cuenta no está activa.');
    if (roles && !roles.includes(real.rol)) throw new ApiError(403, 'No tienes permisos para esta operación.');
    return real;
  }
  const token = getToken();
  const uid = token && db.sessions[token];
  if (!uid) throw new ApiError(401, 'Sesión no válida o expirada.');
  const user = db.users.find((u) => u.id === uid);
  if (!user) throw new ApiError(401, 'Sesión no válida o expirada.');
  if (user.estado === 'BLOQUEADO') {
    delete db.sessions[token];
    saveDb(db);
    throw new ApiError(403, 'Tu cuenta está bloqueada.');
  }
  if (user.estado !== 'ACTIVO') throw new ApiError(403, 'Tu cuenta no está activa.');
  if (roles && !roles.includes(user.rol)) {
    throw new ApiError(403, 'No tienes permisos para esta operación.');
  }
  return user;
}

export const usuarioPublico = (u) => ({
  id: u.id, nombre: u.nombre, apellido: u.apellido, correo: u.correo, rol: u.rol, estado: u.estado,
});
