import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const accessLabels = {
  free: { label: 'Free', tone: 'olive' },
  member: { label: 'Members', tone: 'dusk' },
  paid: { label: 'Shop', tone: 'amber' },
};

const filters = [
  { key: 'all', label: 'All Packs' },
  { key: 'free', label: 'Free' },
  { key: 'member', label: 'Members' },
  { key: 'paid', label: 'Shop' },
];

export default function PrintablesIndex({ printables = [] }) {
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = useMemo(() => {
    if (activeFilter === 'all') {
      return printables;
    }

    return printables.filter((item) => item.access === activeFilter);
  }, [activeFilter, printables]);

  return (
    <SiteLayout>
      <Head title="Printables" />

      <div className="space-y-12">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Screen-Free Calm Activities"
            title="Printable activities & books"
            description="Coloring sheets, Judea hidden-object pages, and Sunday School packs with full page previews. PDF downloads sit safely behind our adult Parental Gate."
          />
          <StorybookButton href={route('heart-peace-k4r.show')} variant="amber" className="shrink-0 text-sm">
            🎁 Free 30-Day Prayer Journal
          </StorybookButton>
        </div>

        {printables.length > 0 ? (
          <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Filter printables by access">
            {filters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter.key}
                onClick={() => setActiveFilter(filter.key)}
                className={`storybook-btn rounded-full px-4 py-2 text-sm font-extrabold text-bark ${
                  activeFilter === filter.key ? 'bg-amberlamp' : 'bg-parchment hover:bg-limestone'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        ) : null}

        {printables.length === 0 ? (
          <StorybookCard className="bg-limestone p-8 text-center">
            <p className="font-story text-xl font-bold text-bark">New printable calm packs are on the way</p>
            <p className="mt-2 text-sm font-semibold text-barksoft">
              Check back soon or pick up our free 30-Day Heart &amp; Peace Prayer &amp; Coloring Journal below.
            </p>
          </StorybookCard>
        ) : filtered.length === 0 ? (
          <StorybookCard className="bg-limestone p-8 text-center">
            <p className="font-story text-lg font-bold text-bark">No printables in this category yet.</p>
          </StorybookCard>
        ) : (
          <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((printable) => {
              const access = accessLabels[printable.access] ?? accessLabels.free;

              return (
                <li key={printable.slug}>
                  <Link
                    href={route('printables.show', printable.slug)}
                    className="storybook-card group flex h-full flex-col overflow-hidden rounded-3xl bg-white transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberlamp"
                  >
                    <div className="aspect-[17/22] w-full overflow-hidden border-b-2 border-bark bg-limestone/70 p-3">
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
                          Preview coming soon
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-2.5 p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StorybookBadge tone={access.tone}>{access.label}</StorybookBadge>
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
        <section className="rounded-3xl border-2 border-bark bg-amberglow/50 p-6 shadow-[0_5px_0_#2B1D14] sm:p-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl space-y-2">
              <StorybookBadge tone="amber">Physical Book Collection</StorybookBadge>
              <h2 className="font-story text-2xl font-bold text-bark sm:text-3xl">
                10-Book Square Illustrated Storybook Series
              </h2>
              <p className="text-sm font-semibold leading-relaxed text-barksoft sm:text-base">
                Collectible 8.5” × 8.5” soft-matte picture books printed for little hands—plus our free 30-Day Heart &amp; Peace Prayer &amp; Coloring Journal companion.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <StorybookButton href={route('heart-peace-k4r.show')} variant="dusk">
                Open Companion Journal
              </StorybookButton>
              <StorybookButton href={route('join.show')} variant="amber">
                Member Perks (CAD$)
              </StorybookButton>
            </div>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
