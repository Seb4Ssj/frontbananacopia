import { useState } from 'react';

const Auth = () => {
  // Estado para alternar entre el formulario de Login y Registro
  const [esLogin, setEsLogin] = useState(true);

  // Estados locales para los campos del formulario
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    contrasena: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (esLogin) {
      console.log("Intentando iniciar sesión con:", formData.correo);
      // Aquí a futuro enviaremos los datos a la API
    } else {
      console.log("Intentando registrar usuario:", formData);
      // Aquí a futuro enviaremos los datos a la API
    }
  };

  return (
    <div className="row justify-content-center mt-5">
      <div className="col-md-6 col-lg-5">
        <div className="card shadow-sm border-0">
          <div className="card-header bg-white border-0 pt-4 pb-0 text-center">
            <div className="btn-group w-100" role="group">
              <button 
                type="button" 
                className={`btn ${esLogin ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setEsLogin(true)}
              >
                Iniciar Sesión
              </button>
              <button 
                type="button" 
                className={`btn ${!esLogin ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setEsLogin(false)}
              >
                Crear Cuenta
              </button>
            </div>
          </div>
          
          <div className="card-body p-4">
            <h3 className="text-center mb-4">
              {esLogin ? 'Bienvenido de nuevo' : 'Únete a UAtech'}
            </h3>

            <form onSubmit={handleSubmit}>
              {/* Campos extra solo para Registro (RF-07 exige nombre y apellido) */}
              {!esLogin && (
                <div className="row mb-3">
                  <div className="col">
                    <label className="form-label">Nombre</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      required={!esLogin}
                    />
                  </div>
                  <div className="col">
                    <label className="form-label">Apellido</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      name="apellido"
                      value={formData.apellido}
                      onChange={handleChange}
                      required={!esLogin}
                    />
                  </div>
                </div>
              )}

              {/* Campos comunes (Correo y Contraseña) */}
              <div className="mb-3">
                <label className="form-label">Correo Electrónico</label>
                <input 
                  type="email" 
                  className="form-control" 
                  name="correo"
                  value={formData.correo}
                  onChange={handleChange}
                  required 
                />
              </div>
              
              <div className="mb-4">
                <label className="form-label">Contraseña</label>
                <input 
                  type="password" 
                  className="form-control" 
                  name="contrasena"
                  value={formData.contrasena}
                  onChange={handleChange}
                  required 
                />
              </div>

              <button type="submit" className="btn btn-primary w-100 btn-lg">
                {esLogin ? 'Ingresar' : 'Registrarse'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;