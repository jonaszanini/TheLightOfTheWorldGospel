import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export default function FollowTheStar() {
  const containerRef = useRef(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyMargin = body.style.margin;

    html.classList.add('fts-game-active');
    body.classList.add('fts-game-active');
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.margin = '0';

    let cancelled = false;
    let gameInstance = null;

    async function boot() {
      try {
        const moduleUrl = `${window.location.origin}/assets/games/follow-the-star/ui.js`;
        const mod = await import(/* @vite-ignore */ moduleUrl);
        if (cancelled || !containerRef.current) {
          return;
        }

        gameInstance = mod.mountFollowTheStarGame(containerRef.current, {
          backUrl: route('play.index'),
          onNavigateBack: () => router.visit(route('play.index')),
        });
      } catch (error) {
        console.error('Failed to mount Follow the Star game:', error);
        if (!cancelled) {
          setLoadError(true);
        }
      }
    }

    boot();

    return () => {
      cancelled = true;
      if (gameInstance && typeof gameInstance.destroy === 'function') {
        gameInstance.destroy();
      }
      html.classList.remove('fts-game-active');
      body.classList.remove('fts-game-active');
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.margin = prevBodyMargin;
    };
  }, []);

  return (
    <>
      <Head title="Follow the Star — Play & Learn">
        <link rel="stylesheet" href="/assets/games/follow-the-star/game.css" />
      </Head>

      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100dvh',
          maxHeight: '100dvh',
          overflow: 'hidden',
          background: '#FAF5EA',
          position: 'relative',
        }}
      >
        {loadError ? (
          <div className="flex h-full w-full items-center justify-center bg-parchment p-6 text-center text-bark">
            <div className="storybook-card max-w-md space-y-4 rounded-3xl bg-limestone p-8">
              <h1 className="font-story text-2xl font-bold text-bark">
                The camels are still getting ready!
              </h1>
              <p className="text-sm font-semibold text-barksoft">
                We couldn&rsquo;t load the game right now. Please head back and try again in a moment.
              </p>
              <Link
                href={route('play.index')}
                className="storybook-btn inline-flex items-center justify-center rounded-2xl bg-amberlamp px-6 py-3 text-sm font-extrabold text-bark"
              >
                Back to Games
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-parchment p-6 text-center text-bark">
            <div className="space-y-3">
              <p className="font-story text-2xl font-bold text-bark">
                Follow the Star
              </p>
              <p className="text-sm font-bold text-barksoft">
                Lighting the desert starlight&hellip;
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
