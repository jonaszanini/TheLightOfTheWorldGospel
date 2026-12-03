import DraftPreviewBanner from '@/Components/DraftPreviewBanner';
import NirvCopyrightNotice from '@/Components/NirvCopyrightNotice';
import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';

export default function PrintablesShow({
  printable,
  subscriptionsLive = false,
  draftPreview = false,
}) {
  return (
    <SiteLayout>
      <Head title={printable.title}>
        {draftPreview ? <meta name="robots" content="noindex, nofollow" /> : null}
      </Head>

      {draftPreview ? (
        <div className="mx-auto max-w-3xl px-4 pt-6">
          <DraftPreviewBanner />
        </div>
      ) : null}

      <article className="mx-auto max-w-3xl px-4 py-8 sm:py-10 space-y-8">
        <Link href={route('printables.index')} className="text-sm font-semibold text-ink underline">
          All printables
        </Link>

        <SectionHeading title={printable.title} description={printable.summary} />

        {printable.previews?.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {printable.previews.map((url, index) => (
              <li key={url ?? index}>
                <div className="overflow-hidden rounded-2xl border-[3px] border-ink bg-linen">
                  <img
                    src={url}
                    alt=""
                    width={1200}
                    height={900}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    className="w-full object-cover"
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {printable.ageRange ? (
          <p className="text-sm font-semibold text-ink/80">Ages: {printable.ageRange}</p>
        ) : null}

        {printable.verseText ? (
          <blockquote className="rounded-2xl border-[3px] border-ink bg-linen p-4 text-lg italic text-ink">
            {printable.verseReference ? (
              <p className="mb-2 text-sm font-bold not-italic">{printable.verseReference} (NIrV)</p>
            ) : null}
            {printable.verseText}
          </blockquote>
        ) : null}

        {printable.description ? (
          <p className="whitespace-pre-line text-base font-semibold leading-relaxed text-ink/90">
            {printable.description}
          </p>
        ) : null}

        {printable.episode ? (
          <StorybookButton href={route('episodes.show', printable.episode.slug)} variant="sky">
            Watch the episode: {printable.episode.title}
          </StorybookButton>
        ) : null}

        {printable.files?.length ? (
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-ink">Files</h2>
            <ul className="space-y-2">
              {printable.files.map((file) => (
                <li
                  key={file.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-ink bg-white px-4 py-3"
                >
                  <div>
                    <p className="font-display font-semibold text-ink">{file.label}</p>
                    {file.pages ? (
                      <p className="text-xs font-semibold text-ink/70">{file.pages} pages</p>
                    ) : null}
                  </div>
                  {printable.canDownload ? (
                    <StorybookButton
                      href={route('printables.files.download', [printable.slug, file.id])}
                      variant="sky"
                      className="min-h-11 px-5"
                    >
                      Download
                    </StorybookButton>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <AccessCard
          printable={printable}
          subscriptionsLive={subscriptionsLive}
        />

        {printable.verseText || printable.verseReference ? (
          printable.verseNotice ? (
            <p className="text-xs font-semibold leading-relaxed text-ink/75">{printable.verseNotice}</p>
          ) : (
            <NirvCopyrightNotice />
          )
        ) : null}
      </article>
    </SiteLayout>
  );
}

function AccessCard({ printable, subscriptionsLive }) {
  if (printable.showMembershipCard) {
    return (
      <StorybookCard className="bg-goldLight/40 p-6">
        <h2 className="font-display text-lg font-bold text-ink">Included with membership</h2>
        <p className="mt-2 text-sm font-semibold text-ink/85">
          {subscriptionsLive
            ? 'Join to download this pack and stream bedtime audio.'
            : 'Membership opens soon. Join the waitlist on our membership page.'}
        </p>
        <StorybookButton href={route('join.show')} variant="gold" className="mt-4 min-h-11">
          {subscriptionsLive ? 'View membership' : 'Join the waitlist'}
        </StorybookButton>
      </StorybookCard>
    );
  }

  if (printable.showLoginCta) {
    return (
      <StorybookCard className="bg-linen p-6">
        <p className="font-semibold text-ink/85">
          Downloads are for verified adult accounts. Pass the parental gate when you register or sign in.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <StorybookButton href={route('login')} variant="sky" className="min-h-11">
            Log in
          </StorybookButton>
          <StorybookButton href={route('register')} variant="white" className="min-h-11">
            Create account
          </StorybookButton>
        </div>
      </StorybookCard>
    );
  }

  return null;
}