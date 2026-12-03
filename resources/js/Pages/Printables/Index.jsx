import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';

const accessLabels = {
  free: { label: 'Free', tone: 'meadow' },
  member: { label: 'Members', tone: 'sky' },
  paid: { label: 'Shop', tone: 'gold' },
};

export default function PrintablesIndex({ printables = [] }) {
  return (
    <SiteLayout>
      <Head title="Printables" />

      <SectionHeading
        eyebrow="Families"
        title="Printable activities"
        description="Coloring sheets and calm packs you can preview here. Downloads are for verified adult accounts behind the parental gate."
      />

      {printables.length === 0 ? (
        <StorybookCard className="mt-8 bg-linen p-6">
          <p className="text-lg font-semibold text-ink/85">New printables are on the way. Check back soon.</p>
        </StorybookCard>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {printables.map((printable) => {
            const access = accessLabels[printable.access] ?? accessLabels.free;

            return (
              <li key={printable.slug}>
                <Link
                  href={route('printables.show', printable.slug)}
                  className="storybook-card group flex h-full flex-col overflow-hidden rounded-2xl border-[3px] border-ink bg-white shadow-[0_6px_0_#2B1D14] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
                >
                  <div className="aspect-[17/22] w-full overflow-hidden bg-linen">
                    {printable.previewUrl ? (
                      <img
                        src={printable.previewUrl}
                        alt=""
                        width={680}
                        height={880}
                        loading="lazy"
                        className="h-full w-full object-contain transition group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center p-6 text-center text-sm font-semibold text-ink/70">
                        Preview coming soon
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StorybookBadge tone={access.tone}>{access.label}</StorybookBadge>
                      {printable.ageRange ? (
                        <span className="text-xs font-semibold text-ink/75">{printable.ageRange}</span>
                      ) : null}
                    </div>
                    <h2 className="font-display text-lg font-bold text-ink line-clamp-2">{printable.title}</h2>
                    {printable.summary ? (
                      <p className="text-sm font-semibold text-ink/80 line-clamp-2">{printable.summary}</p>
                    ) : null}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </SiteLayout>
  );
}