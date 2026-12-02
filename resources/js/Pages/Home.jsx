import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';

export default function Home({ youtubeChannelUrl = '' }) {
  const showYouTube = typeof youtubeChannelUrl === 'string' && youtubeChannelUrl.trim() !== '';

  return (
    <SiteLayout>
      <Head title="" />

      <section className="rounded-2xl bg-sky/50 p-8 shadow-soft sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-gold">Calm Bible stories for kids 3 to 8</p>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-navy sm:text-4xl">
          Warm animated Gospel stories for your family or classroom
        </h1>
        <p className="mt-5 max-w-2xl text-navy/85">
          We are building the official home for <strong>The Light of the World, The Gospel Animated</strong>.
          Episodes, printables, and member resources will appear here soon. For now, enjoy this quiet place to
          learn about our channel and how we protect children online.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {showYouTube && (
            <a
              href={youtubeChannelUrl}
              className="inline-flex items-center justify-center rounded-2xl bg-gold px-6 py-3 text-center font-semibold text-cream shadow-soft transition hover:bg-gold/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy"
              rel="noopener noreferrer"
              target="_blank"
            >
              Find us on YouTube
            </a>
          )}
          <Link
            href={route('contact.create')}
            className="inline-flex min-w-[12rem] flex-col items-center justify-center rounded-2xl border border-navy/15 bg-cream px-6 py-3 text-center font-semibold text-navy shadow-soft transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:min-w-0"
          >
            <span>Contact our team</span>
            <span className="text-sm font-medium text-navy/75">Adults only</span>
          </Link>
        </div>
      </section>

      <section className="mt-10 grid gap-6 sm:grid-cols-3">
        {[
          {
            title: 'Calm by design',
            body: 'Soft 2D animation, gentle pacing, and storybook colors that feel like the videos your kids already love.',
          },
          {
            title: 'Built for parents and teachers',
            body: 'Resources for adults leading worship, homeschool, or bedtime devotions with ages 3 to 8.',
          },
          {
            title: 'Kids\' privacy first',
            body: 'No ads, no trackers, and no child accounts. Our site collects as little as possible.',
          },
        ].map((card) => (
          <article key={card.title} className="rounded-2xl bg-white p-6 shadow-soft">
            <h2 className="font-display text-xl font-semibold text-navy">{card.title}</h2>
            <p className="mt-3 text-navy/80">{card.body}</p>
          </article>
        ))}
      </section>
    </SiteLayout>
  );
}