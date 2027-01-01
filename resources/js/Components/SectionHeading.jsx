export default function SectionHeading({
  eyebrow,
  title,
  description,
  tone = 'light',
  align = 'left',
  className = '',
}) {
  const isDark = tone === 'dark';
  const alignClass = align === 'center' ? 'text-center mx-auto items-center' : '';

  return (
    <header className={`flex flex-col space-y-2.5 ${alignClass} ${className}`.trim()}>
      {eyebrow ? (
        <span
          className={`inline-block w-fit rounded-full border px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest ${
            isDark
              ? 'border-bark bg-amberglow text-bark'
              : 'border-bark bg-olivelight text-olivedeep'
          }`}
        >
          {eyebrow}
        </span>
      ) : null}
      <h2
        className={`font-story text-3xl font-bold leading-tight sm:text-4xl ${
          isDark ? 'text-parchment' : 'text-bark'
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`max-w-2xl text-base font-semibold leading-relaxed ${
            isDark ? 'text-dusklight' : 'text-barksoft'
          }`}
        >
          {description}
        </p>
      ) : null}
    </header>
  );
}
