export default function SectionHeading({ eyebrow, title, description, className = '' }) {
  return (
    <header className={`space-y-3 ${className}`}>
      {eyebrow ? (
        <p className="font-display text-sm font-semibold uppercase tracking-wide text-ochre">{eyebrow}</p>
      ) : null}
      <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">{title}</h2>
      {description ? <p className="max-w-2xl text-ink/85">{description}</p> : null}
    </header>
  );
}