import InputError from '@/Components/InputError';

export default function TextField({
  label,
  id,
  value,
  onChange,
  error,
  type = 'text',
  as = 'input',
  rows = 4,
  hint = '',
  placeholder = '',
  className = '',
}) {
  const inputId = id || (typeof label === 'string' ? label.toLowerCase().replace(/[^a-z0-9]+/g, '_') : undefined);

  const handleChange = (event) => {
    if (typeof onChange === 'function') {
      onChange(event.target.value);
    }
  };

  return (
    <div className={className}>
      {label ? (
        <label htmlFor={inputId} className="admin-label">
          {label}
        </label>
      ) : null}

      {as === 'textarea' ? (
        <textarea
          id={inputId}
          rows={rows}
          placeholder={placeholder}
          className="admin-control min-h-[7rem] resize-y leading-relaxed"
          value={value ?? ''}
          onChange={handleChange}
        />
      ) : (
        <input
          id={inputId}
          type={type}
          placeholder={placeholder}
          className="admin-control"
          value={value ?? ''}
          onChange={handleChange}
        />
      )}

      {hint ? <p className="mt-1 text-xs font-semibold text-barksoft">{hint}</p> : null}
      <InputError message={error} className="mt-1" />
    </div>
  );
}
