function buildSrcSet(entries) {
  if (!Array.isArray(entries)) {
    return '';
  }

  return entries
    .filter((entry) => entry?.url && entry?.width)
    .map((entry) => `${entry.url} ${entry.width}w`)
    .join(', ');
}

export default function HomeHero({ hero }) {
  if (!hero?.fallback) {
    return null;
  }

  const webpSrcSet = buildSrcSet(hero.sources?.webp);
  const squareSrcSet = buildSrcSet(hero.sources?.webpSquare);
  const sizes = hero.sizes ?? '(max-width: 639px) 100vw, 42vw';

  return (
    <div className="storybook-card overflow-hidden rounded-3xl bg-dusk p-3 sm:p-4">
      <div className="relative overflow-hidden rounded-2xl border border-[#E3D7C3]">
        <picture>
          {squareSrcSet ? (
            <source media="(min-width: 640px)" type="image/webp" sizes={sizes} srcSet={squareSrcSet} />
          ) : null}
          {webpSrcSet ? (
            <source type="image/webp" sizes={sizes} srcSet={webpSrcSet} />
          ) : null}
          <img
            src={hero.fallback}
            alt={hero.alt ?? ''}
            width={hero.width ?? 1600}
            height={hero.height ?? 1200}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="aspect-[4/3] w-full object-cover object-center"
          />
        </picture>
      </div>
    </div>
  );
}
