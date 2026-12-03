import InputError from '@/Components/InputError';

export default function TextField({ label, id, value, onChange, error, type = 'text' }) {
  return (
    <div>
      <label htmlFor={id} className="font-display text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        type={type}
        className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
      />
      <InputError message={error} />
    </div>
  );
}