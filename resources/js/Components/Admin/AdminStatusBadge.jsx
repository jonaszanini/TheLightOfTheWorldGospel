const styles = {
  published: 'bg-olivelight text-bark border-bark',
  draft: 'bg-amberglow text-bark border-bark',
  ingest: 'bg-coral/15 text-coral border-coral',
  episode: 'bg-dusklight text-bark border-bark',
  short: 'bg-amberglow text-bark border-bark',
  free: 'bg-olivelight text-bark border-bark',
  member: 'bg-dusklight text-bark border-bark',
  paid: 'bg-amberlamp text-bark border-bark',
  bedtime: 'bg-dusk text-parchment border-bark',
  morning: 'bg-amberglow text-bark border-bark',
  old: 'bg-limestone text-bark border-bark',
  new: 'bg-dusklight text-bark border-bark',
};

export default function AdminStatusBadge({ value, label, className = '' }) {
  const key = String(value ?? '').toLowerCase();
  const display = label ?? String(value ?? '').replace(/^\w/, (c) => c.toUpperCase());

  return (
    <span
      className={`inline-flex items-center rounded-full border-2 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide ${
        styles[key] ?? 'bg-limestone text-bark border-bark'
      } ${className}`.trim()}
    >
      {display}
    </span>
  );
}
