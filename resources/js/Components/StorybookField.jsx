import InputError from '@/Components/InputError';
import PasswordInput from '@/Components/PasswordInput';
import { formControlClass, formLabelClass } from '@/lib/formControls';

export default function StorybookField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  autoComplete,
  error,
  hint,
  children,
  multiline = false,
  rows = 4,
  required,
  inputMode,
  name,
  className = '',
  ...inputProps
}) {
  const controlClass = `${formControlClass} ${className}`.trim();
  const invalid = Boolean(error);

  return (
    <div>
      <label htmlFor={id} className={formLabelClass}>
        {label}
      </label>
      {children ??
        (multiline ? (
          <textarea
            id={id}
            name={name ?? id}
            rows={rows}
            required={required}
            className={controlClass}
            value={value}
            onChange={onChange}
            aria-invalid={invalid || undefined}
            {...inputProps}
          />
        ) : type === 'password' ? (
          <PasswordInput
            id={id}
            name={name ?? id}
            inputMode={inputMode}
            autoComplete={autoComplete}
            required={required}
            className={className}
            value={value}
            onChange={onChange}
            aria-invalid={invalid || undefined}
            {...inputProps}
          />
        ) : (
          <input
            id={id}
            name={name ?? id}
            type={type}
            inputMode={inputMode}
            autoComplete={autoComplete}
            required={required}
            className={controlClass}
            value={value}
            onChange={onChange}
            aria-invalid={invalid || undefined}
            {...inputProps}
          />
        ))}
      {hint ? <p className="mt-1.5 text-xs font-semibold text-barksoft">{hint}</p> : null}
      <InputError message={error} className="mt-1.5" />
    </div>
  );
}
