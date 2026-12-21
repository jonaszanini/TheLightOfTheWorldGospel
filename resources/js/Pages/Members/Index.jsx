import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link } from '@inertiajs/react';

export default function MembersIndex({ message, episodes = [] }) {
  return (
    <AuthStorybookLayout wide>
      <Head title="Members">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-2xl bg-white p-7 sm:p-9">
        <StorybookBadge tone="olive">Active Family Sanctuary</StorybookBadge>
        <h1 className="mt-3 font-story text-3xl font-bold text-bark">Members area</h1>
        <p className="mt-2 text-sm font-semibold leading-relaxed text-barksoft sm:text-base">{message}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <StorybookButton href={route('members.bedtime')} variant="dusk">
            🌙 Bedtime &amp; Morning Audio
          </StorybookButton>
          <StorybookButton href={route('printables.index')} variant="olive">
            🖍️ Printable Calm Packs
          </StorybookButton>
          <StorybookButton href={route('episodes.index')} variant="amber">
            🎬 Calm Episodes
          </StorybookButton>
        </div>

        {episodes.length > 0 ? (
          <div className="mt-8 border-t-2 border-sanddark pt-6">
            <h2 className="font-story text-lg font-bold text-bark">Included Episodes</h2>
            <ul className="mt-3 space-y-2.5">
              {episodes.map((episode) => (
                <li
                  key={episode.slug}
                  className="flex items-center justify-between rounded-2xl border-2 border-bark/20 bg-limestone/60 px-4 py-3 text-sm font-bold text-bark"
                >
                  <span>{episode.title}</span>
                  <Link
                    href={route('episodes.show', episode.slug)}
                    className="text-xs font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep"
                  >
                    Watch →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
