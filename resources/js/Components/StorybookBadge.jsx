export default function StorybookBadge({ className = '', children, tone = 'gold' }) {
  const tones = {
    gold: 'bg-gold text-ink',
    meadow: 'bg-meadow text-ink',
    linen: 'bg-linen text-ink',
    sky: 'bg-sky text-ink',
  };

  return (
    <span className={`storybook-badge px-3 py-1 text-xs sm:text-sm ${tones[tone] ?? tones.gold} ${className}`}>
      {children}
    </span>
  );
}