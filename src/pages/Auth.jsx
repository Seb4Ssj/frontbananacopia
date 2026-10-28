import { useContext, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import FormField from '../components/FormField';

const VACIO = { nombre: '', apellido: '', correo: '', contrasena: '' };

const Auth = () => {
  const { user, login, registrar } = useContext(AuthContext);
  const location = useLocation();
  const from = location.state?.from;

  const [esLogin, setEsLogin] = useState(true);
  const [formData, setFormData] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);

  // RF-08: admin -> administración; cliente -> destino autorizado (carrito si venía de pagar).
  if (user) {
    if (user.rol === 'ADMIN') return <Navigate to="/admin" replace />;
    const destino = from && !from.startsWith('/admin') ? from : '/';
    return <Navigate to={destino} replace />;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errores[e.target.name]) setErrores({ ...errores, [e.target.name]: undefined });
  };

  const cambiarModo = (login) => {
    setEsLogin(login); setErrores({}); setMensaje('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true); setErrores({}); setMensaje('');
    try {
      if (esLogin) await login(formData.correo, formData.contrasena);
      else await registrar(formData); // el rol nunca se envía: el registro solo crea clientes (RF-07)
    } catch (err) {
      setErrores(err.fields || {});
      setMensaje(err.message || 'Ocurrió un error inesperado.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="row justify-content-center mt-5 mx-0">
      <div className="col-md-6 col-lg-5">
        <div className="card shadow-sm border-0">
          <div className="card-header bg-white border-0 pt-4 pb-0 text-center">
            <div className="btn-group w-100" role="group" aria-label="Modo de acceso">
              <button type="button" className={`btn ${esLogin ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => cambiarModo(true)}>
                Iniciar Sesión
              </button>
              <button type="button" className={`btn ${!esLogin ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => cambiarModo(false)}>
                Crear Cuenta
              </button>
            </div>
          </div>

          <div className="card-body p-4">
            <h3 className="text-center mb-4">{esLogin ? 'Bienvenido de nuevo' : 'Únete a UAtech'}</h3>

            {from === '/carrito' && (
              <div className="alert alert-info" role="status">Inicia sesión o crea una cuenta para continuar con tu compra. Tu carrito se conservará.</div>
            )}
            {mensaje && <div className="alert alert-danger" role="alert">{mensaje}</div>}

            <form onSubmit={handleSubmit} noValidate>
              {!esLogin && (
                <div className="row">
                  <div className="col">
                    <FormField label="Nombre" name="nombre" value={formData.nombre} onChange={handleChange} error={errores.nombre} />
                  </div>
                  <div className="col">
                    <FormField label="Apellido" name="apellido" value={formData.apellido} onChange={handleChange} error={errores.apellido} />
                  </div>
                </div>
              )}
              <FormField label="Correo Electrónico" name="correo" type="email" autoComplete="email"
                value={formData.correo} onChange={handleChange} error={errores.correo} />
              <FormField label="Contraseña" name="contrasena" type="password"
                autoComplete={esLogin ? 'current-password' : 'new-password'}
                help={!esLogin ? 'Mínimo 8 caracteres, con letras y números.' : undefined}
                value={formData.contrasena} onChange={handleChange} error={errores.contrasena} />

              <button type="submit" className="btn btn-primary w-100 btn-lg mt-2" disabled={enviando}>
                {enviando ? 'Procesando...' : esLogin ? 'Ingresar' : 'Registrarse'}
              </button>
            </form>

            {esLogin && (
              <p className="small text-muted mt-4 mb-0">
                Cuentas de prueba (simulación): <code>admin@uatech.cl</code> / <code>Admin123!</code> ·{' '}
                <code>cliente@uatech.cl</code> / <code>Cliente123!</code>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
