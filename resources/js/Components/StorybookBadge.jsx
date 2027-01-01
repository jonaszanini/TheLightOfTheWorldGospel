import ExpandablePill from '@/Components/ExpandablePill';

export default function StorybookBadge({
  className = '',
  children,
  tone = 'amber',
  tooltipPosition = 'top',
  allowWrap = false,
}) {
  const tones = {
    amber: 'bg-amberglow text-bark',
    gold: 'bg-amberglow text-bark',
    amberSolid: 'bg-amberlamp text-bark',
    olive: 'bg-olivelight text-bark',
    meadow: 'bg-olivelight text-bark',
    oliveSolid: 'bg-olivedeep text-parchment',
    limestone: 'bg-limestone text-bark',
    linen: 'bg-limestone text-bark',
    dusk: 'bg-dusklight text-bark',
    sky: 'bg-dusklight text-bark',
    duskSolid: 'bg-dusk text-parchment',
    coral: 'bg-coral/15 text-coral border-coral',
  };

  return (
    <ExpandablePill
      tooltipPosition={tooltipPosition}
      allowWrap={allowWrap}
      className={`storybook-badge px-3 py-1 text-[11px] font-extrabold tracking-wide ${
        tones[tone] ?? tones.amber
      } ${className}`.trim()}
    >
      {children}
    </ExpandablePill>
  );
}
