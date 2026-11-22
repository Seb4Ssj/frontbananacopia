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
  const [registroOk, setRegistroOk] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (user) {
    if (user.rol === 'ADMIN') return <Navigate to="/admin" replace />;
    const destino = from && !from.startsWith('/admin') ? from : '/';
    return <Navigate to={destino} replace />;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errores[e.target.name]) setErrores({ ...errores, [e.target.name]: undefined });
  };

  const cambiarModo = (loginMode) => {
    setEsLogin(loginMode);
    setErrores({});
    setMensaje('');
    setRegistroOk('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setErrores({});
    setMensaje('');
    setRegistroOk('');
    try {
      if (esLogin) {
        await login(formData.correo, formData.contrasena);
      } else {
        const res = await registrar(formData);
        setFormData(VACIO);
        setRegistroOk(res?.mensaje || 'Cuenta creada. Revisa tu correo para activarla dentro de las próximas 24 horas.');
      }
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
            <h3 className="text-center mb-4">{esLogin ? 'Bienvenido de nuevo' : 'Únete a BananaScript'}</h3>

            {from === '/carrito' && (
              <div className="alert alert-info" role="status">Inicia sesión o crea una cuenta para continuar con tu compra. Tu carrito se conservará.</div>
            )}
            {registroOk && <div className="alert alert-success" role="status">{registroOk}</div>}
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
              <FormField
                label={esLogin ? 'Correo o usuario' : 'Correo Electrónico'}
                name="correo"
                type={esLogin ? 'text' : 'email'}
                autoComplete="email"
                value={formData.correo}
                onChange={handleChange}
                error={errores.correo}
              />
              {esLogin ? (
                <FormField
                  label="Contraseña"
                  name="contrasena"
                  type="password"
                  autoComplete="current-password"
                  value={formData.contrasena}
                  onChange={handleChange}
                  error={errores.contrasena}
                />
              ) : (
                <p className="small text-muted">
                  Te enviaremos un enlace válido por 24 horas a tu correo para activar tu cuenta y definir tu contraseña.
                </p>
              )}

              <button type="submit" className="btn btn-primary w-100 btn-lg mt-2" disabled={enviando}>
                {enviando ? 'Procesando...' : esLogin ? 'Ingresar' : 'Registrarse'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
