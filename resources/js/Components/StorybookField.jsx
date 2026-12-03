import InputError from '@/Components/InputError';

export default function StorybookField({ id, label, type = 'text', value, onChange, autoComplete, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="block font-display text-sm font-semibold text-ink">
        {label}
      </label>
      {children ?? (
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold text-ink"
          value={value}
          onChange={onChange}
        />
      )}
      {hint ? <p className="mt-1 text-xs font-semibold text-ink/70">{hint}</p> : null}
      <InputError message={error} className="mt-1" />
    </div>
  );
}