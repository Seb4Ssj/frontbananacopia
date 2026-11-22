// Campo de formulario con error por campo (CC-03) y atributos de accesibilidad (RNF-07).
const FormField = ({ label, name, error, help, as: Tag = 'input', children, ...rest }) => {
  const id = `f-${name}`;
  const base = Tag === 'select' ? 'form-select' : 'form-control';
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      <Tag
        id={id}
        name={name}
        className={`${base} ${error ? 'is-invalid' : ''}`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        {...rest}
      >
        {children}
      </Tag>
      {help && <div className="form-text">{help}</div>}
      {error && <div id={`${id}-err`} className="invalid-feedback">{error}</div>}
    </div>
  );
};

export default FormField;
