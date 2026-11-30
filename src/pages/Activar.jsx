import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { authService } from '../services/authService';
import FormField from '../components/FormField';

// RF-11: la cuenta se activa con el enlace de un solo uso (vigencia 24 h) enviado por correo.
const Activar = () => {
  const { token: paramToken } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || paramToken || '';

  const [estado, setEstado] = useState(token ? 'formulario' : 'invalido'); // formulario | invalido | listo
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState(token ? '' : 'Falta el token de activación en el enlace.');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setErrores({});
    setMensaje('');
    setEnviando(true);
    try {
      await authService.activarCuenta(token, password, passwordConfirm);
      setEstado('listo');
    } catch (err) {
      if (err.status === 410) {
        setMensaje(err.message);
        setEstado('invalido');
      } else {
        setErrores(err.fields || {});
        if (!err.fields || !Object.keys(err.fields).length) setMensaje(err.message);
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="row justify-content-center mt-5 mx-0">
      <div className="col-md-6 col-lg-5">
        <div className="card shadow-sm border-0 p-4">
          <h3 className="mb-3">Activar cuenta</h3>
          {estado === 'invalido' && (
            <>
              <div className="alert alert-danger" role="alert">{mensaje}</div>
              <Link to="/" className="btn btn-outline-secondary">Ir al inicio</Link>
            </>
          )}
          {estado === 'listo' && (
            <>
              <div className="alert alert-success" role="status">
                Tu cuenta fue activada correctamente. Ya puedes iniciar sesión.
              </div>
              <Link to="/auth" className="btn btn-primary">Iniciar sesión</Link>
            </>
          )}
          {estado === 'formulario' && (
            <form onSubmit={enviar} noValidate>
              <p className="text-muted">Define tu contraseña para activar tu cuenta.</p>
              {mensaje && <div className="alert alert-danger" role="alert">{mensaje}</div>}
              <FormField
                label="Contraseña"
                name="password"
                type="password"
                autoComplete="new-password"
                help="Mínimo 8 caracteres, no común ni solo numérica."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errores.password}
              />
              <FormField
                label="Confirmar contraseña"
                name="password_confirm"
                type="password"
                autoComplete="new-password"
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                error={errores.password_confirm}
              />
              <button className="btn btn-primary w-100" disabled={enviando}>
                {enviando ? 'Activando...' : 'Activar cuenta'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Activar;
