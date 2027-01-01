import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const accessTones = {
  free: 'olive',
  member: 'dusk',
  paid: 'amber',
};

const FILTER_KEYS = ['all', 'free', 'member', 'paid'];

export default function PrintablesIndex({ printables = [] }) {
  const { t } = useI18n();
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = useMemo(() => {
    if (activeFilter === 'all') {
      return printables;
    }

    return printables.filter((item) => item.access === activeFilter);
  }, [activeFilter, printables]);

  return (
    <SiteLayout>
      <Head title={t('web.printables.head_title')} />

      <div className="space-y-12">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <SectionHeading
            eyebrow={t('web.printables.eyebrow')}
            title={t('web.printables.title')}
            description={t('web.printables.description')}
          />
          <StorybookButton href={route('heart-peace-k4r.show')} variant="amber" className="shrink-0 text-sm">
            {t('web.printables.free_journal_cta')}
          </StorybookButton>
        </div>

        {printables.length > 0 ? (
          <div className="flex flex-wrap gap-2.5" role="tablist" aria-label={t('web.printables.filter_aria')}>
            {FILTER_KEYS.map((filterKey) => (
              <button
                key={filterKey}
                type="button"
                role="tab"
                aria-selected={activeFilter === filterKey}
                onClick={() => setActiveFilter(filterKey)}
                className={`storybook-btn rounded-full px-4 py-2 text-sm font-extrabold text-bark ${
                  activeFilter === filterKey ? 'bg-amberlamp' : 'bg-parchment hover:bg-limestone'
                }`}
              >
                {t(`web.printables.filters.${filterKey}`)}
              </button>
            ))}
          </div>
        ) : null}

        {printables.length === 0 ? (
          <StorybookCard className="bg-limestone p-8 text-center">
            <p className="font-story text-xl font-bold text-bark">{t('web.printables.empty_title')}</p>
            <p className="mt-2 text-sm font-semibold text-barksoft">
              {t('web.printables.empty_body')}
            </p>
          </StorybookCard>
        ) : filtered.length === 0 ? (
          <StorybookCard className="bg-limestone p-8 text-center">
            <p className="font-story text-lg font-bold text-bark">{t('web.printables.no_match')}</p>
          </StorybookCard>
        ) : (
          <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((printable) => {
              const accessKey = accessTones[printable.access] ? printable.access : 'free';
              const tone = accessTones[accessKey];

              return (
                <li key={printable.slug}>
                  <Link
                    href={route('printables.show', printable.slug)}
                    className="storybook-card group flex h-full flex-col overflow-hidden rounded-3xl bg-white transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberlamp"
                  >
                    <div className="aspect-[17/22] w-full overflow-hidden border-b border-[#E3D7C3] bg-limestone/70 p-3">
                      {printable.previewUrl ? (
                        <img
                          src={printable.previewUrl}
                          alt=""
                          width={680}
                          height={880}
                          loading="lazy"
                          className="h-full w-full rounded-xl object-contain transition group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center p-6 text-center text-sm font-bold text-barksoft">
                          {t('web.printables.preview_coming_soon')}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-2.5 p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StorybookBadge tone={tone}>{t(`web.printables.access.${accessKey}`)}</StorybookBadge>
                        {printable.ageRange ? (
                          <span className="text-xs font-extrabold text-barksoft">{printable.ageRange}</span>
                        ) : null}
                      </div>
                      <h2 className="line-clamp-2 font-story text-xl font-bold text-bark">{printable.title}</h2>
                      {printable.summary ? (
                        <p className="line-clamp-2 text-sm font-semibold text-barksoft">{printable.summary}</p>
                      ) : null}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {/* Companion Storybook Series Card */}
        <section className="rounded-3xl border border-[#E3D7C3] bg-amberglow/50 p-6 shadow-[0_6px_20px_rgba(43,29,20,0.06)] sm:p-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-2">
              <StorybookBadge tone="amber">{t('web.printables.series_badge')}</StorybookBadge>
              <h2 className="font-story text-2xl font-bold text-bark sm:text-3xl">
                {t('web.printables.series_title')}
              </h2>
              <p className="text-sm font-semibold leading-relaxed text-barksoft sm:text-base">
                {t('web.printables.series_desc')}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <StorybookButton href={route('heart-peace-k4r.show')} variant="dusk">
                {t('web.printables.open_journal')}
              </StorybookButton>
              <StorybookButton href={route('join.show')} variant="amber">
                {t('web.printables.member_perks_cta')}
              </StorybookButton>
            </div>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
