import './FormField.css';

export default function FormField({ label, required, error, hint, children }) {
  return (
    <label className="form-field">
      <span className="form-field__label">
        {label}
        {required ? <span className="form-field__required"> *</span> : null}
      </span>
      {children}
      {hint && !error ? <span className="form-field__hint">{hint}</span> : null}
      {error ? <span className="form-field__error">{error}</span> : null}
    </label>
  );
}
