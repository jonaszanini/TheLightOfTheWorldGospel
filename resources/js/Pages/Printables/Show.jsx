import DraftPreviewBanner from '@/Components/DraftPreviewBanner';
import NirvCopyrightNotice from '@/Components/NirvCopyrightNotice';
import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Play } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

export default function PrintablesShow({
  printable,
  subscriptionsLive = false,
  draftPreview = false,
}) {
  const { t } = useI18n();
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

      <article className="mx-auto max-w-3xl space-y-8">
        {draftPreview ? <DraftPreviewBanner /> : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={route('printables.index')}
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-dusk hover:text-amberdeep"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('web.printables.show_back')}</span>
          </Link>
          <div className="flex flex-wrap gap-2">
            {printable.ageRange ? (
              <StorybookBadge tone="olive">{t('web.printables.ages_label', { range: printable.ageRange })}</StorybookBadge>
            ) : null}
          </div>
        </div>

        <SectionHeading
          eyebrow={t('web.printables.show_eyebrow')}
          title={printable.title}
          description={printable.summary}
        />

        {previews.length ? (
          <section aria-label={t('web.printables.previews_aria')} className="space-y-4">
            <div className="storybook-card overflow-hidden rounded-3xl bg-limestone p-3 sm:p-5">
              <div className="aspect-[17/22] w-full overflow-hidden rounded-2xl border border-[#E3D7C3] bg-white">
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
                  className="storybook-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-parchment px-4 py-2 text-sm font-extrabold text-bark hover:bg-limestone"
                  onClick={() => goTo(activeIndex - 1)}
                  aria-label={t('web.printables.prev_page_aria')}
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  {t('web.printables.prev')}
                </button>
                <p className="text-sm font-extrabold text-barksoft" aria-live="polite">
                  {t('web.printables.page_counter', { current: activeIndex + 1, total: previews.length })}
                </p>
                <button
                  type="button"
                  className="storybook-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-parchment px-4 py-2 text-sm font-extrabold text-bark hover:bg-limestone"
                  onClick={() => goTo(activeIndex + 1)}
                  aria-label={t('web.printables.next_page_aria')}
                >
                  {t('web.printables.next')}
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            {previews.length > 1 ? (
              <ul
                className="calm-scroll flex gap-2.5 overflow-x-auto pb-2"
                role="tablist"
                aria-label={t('web.printables.thumbnails_aria')}
              >
                {previews.map((url, index) => (
                  <li key={url ?? index} role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={index === activeIndex}
                      aria-label={t('web.printables.show_preview_aria', { page: index + 1 })}
                      className={`shrink-0 overflow-hidden rounded-xl border border-[#E3D7C3] bg-white transition ${
                        index === activeIndex
                          ? 'ring-2 ring-amberlamp ring-offset-2 ring-offset-parchment'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      onClick={() => setActiveIndex(index)}
                    >
                      <div className="aspect-[17/22] w-14 sm:w-16">
                        <img src={url} alt="" className="h-full w-full object-contain" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}

        {printable.verseText ? (
          <blockquote className="storybook-card rounded-3xl bg-amberglow/60 p-6 font-story text-lg font-bold italic text-bark">
            {printable.verseReference ? (
              <p className="mb-2 font-sans text-xs font-extrabold uppercase not-italic tracking-wider text-amberdeep">
                {t('web.printables.scripture_ref_with_version', { ref: printable.verseReference })}
              </p>
            ) : null}
            {printable.verseText}
          </blockquote>
        ) : null}

        {printable.description ? (
          <p className="whitespace-pre-line text-base font-semibold leading-relaxed text-barksoft">
            {printable.description}
          </p>
        ) : null}

        {printable.episode ? (
          <StorybookButton href={route('episodes.show', printable.episode.slug)} variant="dusk" className="gap-2">
            <Play className="h-4 w-4 fill-parchment" aria-hidden="true" />
            {t('web.printables.watch_episode_title', { title: printable.episode.title })}
          </StorybookButton>
        ) : null}

        {printable.files?.length ? (
          <section className="space-y-3">
            <h2 className="font-story text-2xl font-bold text-bark">{t('web.printables.downloadable_files')}</h2>
            <ul className="space-y-3">
              {printable.files.map((file) => (
                <li
                  key={file.id}
                  className="storybook-card-soft flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4"
                >
                  <div>
                    <p className="font-story text-base font-bold text-bark">{file.label}</p>
                    {file.pages ? (
                      <p className="text-xs font-bold text-barksoft">{t('web.printables.pages_pdf', { count: file.pages })}</p>
                    ) : null}
                  </div>
                  {printable.canDownload ? (
                    <StorybookButton
                      href={route('printables.files.download', [printable.slug, file.id])}
                      variant="amber"
                      className="min-h-11 gap-2 px-5 text-sm"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {t('web.printables.download')}
                    </StorybookButton>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <AccessCard printable={printable} subscriptionsLive={subscriptionsLive} t={t} />

        {printable.verseText || printable.verseReference ? (
          <div className="rounded-2xl border border-sanddark bg-limestone/60 p-4">
            {printable.verseNotice ? (
              <p className="text-xs font-semibold leading-relaxed text-barksoft">{printable.verseNotice}</p>
            ) : (
              <NirvCopyrightNotice />
            )}
          </div>
        ) : null}
      </article>
    </SiteLayout>
  );
}

function AccessCard({ printable, subscriptionsLive, t }) {
  if (printable.showMembershipCard) {
    return (
      <StorybookCard className="bg-amberglow/55 p-6 sm:p-7">
        <h2 className="font-story text-xl font-bold text-bark">{t('web.printables.membership_card_title')}</h2>
        <p className="mt-2 text-sm font-semibold text-barksoft">
          {subscriptionsLive
            ? t('web.printables.membership_card_live')
            : t('web.printables.membership_card_waitlist')}
        </p>
        <StorybookButton href={route('join.show')} variant="amber" className="mt-5 min-h-11">
          {subscriptionsLive ? t('web.printables.membership_cta_live') : t('web.printables.membership_cta_waitlist')}
        </StorybookButton>
      </StorybookCard>
    );
  }

  if (printable.showLoginCta) {
    return (
      <StorybookCard className="bg-limestone p-6 sm:p-7">
        <p className="text-sm font-semibold text-bark">
          {t('web.printables.login_card_text')}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <StorybookButton href={route('login')} variant="dusk" className="min-h-11">
            {t('web.printables.parent_login')}
          </StorybookButton>
          <StorybookButton href={route('register')} variant="parchment" className="min-h-11">
            {t('web.printables.create_adult_account')}
          </StorybookButton>
        </div>
      </StorybookCard>
    );
  }

  return null;
}
