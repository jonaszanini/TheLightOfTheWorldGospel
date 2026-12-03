import DraftPreviewBanner from '@/Components/DraftPreviewBanner';
import NirvCopyrightNotice from '@/Components/NirvCopyrightNotice';
import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

export default function PrintablesShow({
  printable,
  subscriptionsLive = false,
  draftPreview = false,
}) {
  const previews = printable.previews ?? [];
  const [activeIndex, setActiveIndex] = useState(0);

  const goTo = useCallback(
    (index) => {
      if (previews.length === 0) {
        return;
      }
      const wrapped = ((index % previews.length) + previews.length) % previews.length;
      setActiveIndex(wrapped);
    },
    [previews.length],
  );

  useEffect(() => {
    if (activeIndex >= previews.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, previews.length]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (previews.length < 2) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(activeIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(activeIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, goTo, previews.length]);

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

        {previews.length ? (
          <section aria-label="Printable preview pages" className="space-y-4">
            <div className="overflow-hidden rounded-2xl border-[3px] border-ink bg-linen">
              <div className="aspect-[17/22] w-full">
                <img
                  src={previews[activeIndex]}
                  alt=""
                  width={680}
                  height={880}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            {previews.length > 1 ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  className="storybook-btn inline-flex min-h-11 items-center gap-2 bg-white px-4 py-2 font-display text-sm font-semibold text-ink"
                  onClick={() => goTo(activeIndex - 1)}
                  aria-label="Previous preview page"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  Previous
                </button>
                <p className="text-sm font-semibold text-ink/80" aria-live="polite">
                  Page {activeIndex + 1} of {previews.length}
                </p>
                <button
                  type="button"
                  className="storybook-btn inline-flex min-h-11 items-center gap-2 bg-white px-4 py-2 font-display text-sm font-semibold text-ink"
                  onClick={() => goTo(activeIndex + 1)}
                  aria-label="Next preview page"
                >
                  Next
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            {previews.length > 1 ? (
              <ul
                className="flex gap-2 overflow-x-auto pb-1"
                role="tablist"
                aria-label="Preview thumbnails"
              >
                {previews.map((url, index) => (
                  <li key={url ?? index} role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={index === activeIndex}
                      aria-label={`Show preview page ${index + 1}`}
                      className={`shrink-0 overflow-hidden rounded-xl border-2 border-ink ${
                        index === activeIndex ? 'ring-2 ring-sky ring-offset-2' : ''
                      }`}
                      onClick={() => setActiveIndex(index)}
                    >
                      <div className="aspect-[17/22] w-14 sm:w-16 bg-linen">
                        <img src={url} alt="" className="h-full w-full object-contain" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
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

        <AccessCard printable={printable} subscriptionsLive={subscriptionsLive} />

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