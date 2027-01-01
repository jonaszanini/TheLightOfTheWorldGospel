import LampLogo from '@/Components/LampLogo';
import { useI18n } from '@/hooks/useI18n';
import { Link } from '@inertiajs/react';
import { Play } from 'lucide-react';

export default function ShortCard({ short, onWatch }) {
  const { t } = useI18n();
  const href = route('episodes.show', short.slug);

  const handleClick = (event) => {
    if (onWatch) {
      event.preventDefault();
      onWatch(short);
    }
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className="storybook-card group flex h-full flex-col overflow-hidden rounded-2xl bg-surface transition hover:-translate-y-0.5 hover:bg-amberglow/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberlamp"
      aria-label={t('common.short_card.watch_aria', { title: short.title })}
    >
      <div className="relative aspect-[9/16] w-full overflow-hidden border-b border-[#E3D7C3] bg-gradient-to-br from-limestone via-parchment to-amberglow">
        {short.thumbnailUrl ? (
          <img
            src={short.thumbnailUrl}
            alt=""
            width={270}
            height={480}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4" aria-hidden="true">
            <LampLogo className="h-14 w-14" decorative />
          </div>
        )}
        <span className="absolute left-2.5 top-2.5 rounded-full border border-bark/10/10 bg-parchment/95 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-bark">
          {t('common.short_card.short_badge')}
        </span>
        <span className="absolute bottom-2.5 right-2.5 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#C98A2E] bg-amberlamp px-3 text-xs font-extrabold text-bark shadow-[0_2px_0_#B87B22]">
          <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
          <span>{t('common.short_card.watch')}</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 font-story text-sm font-bold leading-snug text-bark">{short.title}</h3>
        {short.bibleReference ? (
          <p
            title={short.bibleReference}
            className="line-clamp-1 text-[11px] font-extrabold text-olivedeep"
          >
            {short.bibleReference}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
