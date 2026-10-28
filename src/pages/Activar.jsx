import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { authService } from '../services/authService';
import FormField from '../components/FormField';

// RF-11: la cuenta creada por un administrador se activa con un enlace de un solo uso.
const Activar = () => {
  const { token } = useParams();
  const [estado, setEstado] = useState('verificando'); // verificando | valido | invalido | listo
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    authService.verificarActivacion(token)
      .then((r) => { setCorreo(r.correo); setEstado('valido'); })
      .catch((e) => { setMensaje(e.message); setEstado('invalido'); });
  }, [token]);

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await authService.activarCuenta(token, contrasena);
      setEstado('listo');
    } catch (err) {
      if (err.status === 410) { setMensaje(err.message); setEstado('invalido'); }
      else setError(err.fields?.contrasena || err.message);
    }
  };

  return (
    <div className="row justify-content-center mt-5 mx-0">
      <div className="col-md-6 col-lg-5">
        <div className="card shadow-sm border-0 p-4">
          <h3 className="mb-3">Activar cuenta</h3>
          {estado === 'verificando' && <div className="spinner-border" role="status" />}
          {estado === 'invalido' && (
            <>
              <div className="alert alert-danger" role="alert">{mensaje}</div>
              <Link to="/" className="btn btn-outline-secondary">Ir al inicio</Link>
            </>
          )}
          {estado === 'listo' && (
            <>
              <div className="alert alert-success" role="status">Tu cuenta fue activada.</div>
              <Link to="/auth" className="btn btn-primary">Iniciar sesión</Link>
            </>
          )}
          {estado === 'valido' && (
            <form onSubmit={enviar} noValidate>
              <p className="text-muted">Define la contraseña para <strong>{correo}</strong>.</p>
              <FormField label="Contraseña" name="contrasena" type="password" autoComplete="new-password"
                help="Mínimo 8 caracteres, con letras y números."
                value={contrasena} onChange={(e) => setContrasena(e.target.value)} error={error} />
              <button className="btn btn-primary w-100">Activar cuenta</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Activar;
