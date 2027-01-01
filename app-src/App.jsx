import { useCallback, useEffect, useState } from 'react';
import {
  Compass,
  Gamepad2,
  Home,
  Shield,
  Tv,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { apiClient } from '@shared/api-client.js';
import { entitlements } from '@shared/entitlements.js';
import {
  isOnline,
  onConnectivityChange,
  pushBackHandler,
  resolveAssetUrl,
  triggerHaptic,
} from '@shared/platform-bridge.js';
import {
  normalizeBootstrapCatalog,
  OFFLINE_AUDIO_TRACKS,
  OFFLINE_BOOKS_PRINTABLES,
  OFFLINE_EPISODES,
  OFFLINE_STORIES,
} from './data/offlineCatalog.js';
import { readStickerBook } from './lib/stickerBook.js';
import { AppI18nProvider, useAppI18n } from './lib/i18n.jsx';
import GameHost from './components/GameHost.jsx';
import HomeView from './views/HomeView.jsx';
import GamesView from './views/GamesView.jsx';
import ActivitiesView from './views/ActivitiesView.jsx';
import VideosView from './views/VideosView.jsx';
import ParentsView from './views/ParentsView.jsx';

const NAV_ITEMS = [
  { id: 'home', Icon: Home },
  { id: 'games', Icon: Gamepad2 },
  { id: 'activities', Icon: Compass },
  { id: 'videos', Icon: Tv },
  { id: 'parents', Icon: Shield },
];

export default function App() {
  return (
    <AppI18nProvider>
      <AppShell />
    </AppI18nProvider>
  );
}

function AppShell() {
  const { t } = useAppI18n();
  const [activeNav, setActiveNav] = useState('home');
  const [navHistory, setNavHistory] = useState(['home']);
  const [activitiesTab, setActivitiesTab] = useState('hidden-objects');
  const [activeGame, setActiveGame] = useState(null);

  const [online, setOnline] = useState(() => isOnline());
  const [stickerBook, setStickerBook] = useState(() => readStickerBook());
  const [catalog, setCatalog] = useState(() => ({
    episodes: OFFLINE_EPISODES.map((ep) => ({ ...ep, _isOfflineFallback: true })),
    stories: OFFLINE_STORIES.map((st) => ({ ...st, _isOfflineFallback: true })),
    audioTracks: OFFLINE_AUDIO_TRACKS.map((tr) => ({ ...tr, _isOfflineFallback: true })),
    printables: OFFLINE_BOOKS_PRINTABLES.map((pr) => ({ ...pr, _isOfflineFallback: true })),
  }));

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = t('app.meta.html_title');
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) {
        descMeta.setAttribute('content', t('app.meta.html_description'));
      }
      const appleTitleMeta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
      if (appleTitleMeta) {
        appleTitleMeta.setAttribute('content', t('app.meta.app_title'));
      }
    }
  }, [t]);

  const refreshStickers = useCallback(() => {
    setStickerBook(readStickerBook());
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const data = await apiClient.fetchBootstrap();
      if (data) {
        setCatalog(normalizeBootstrapCatalog(data));
      }
      if (apiClient.getToken()) {
        await entitlements.refreshFromApi(apiClient);
      }
    } catch {
      // Offline-first: gracefully keep bundled offline catalog.
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();

    const unsubConnectivity = onConnectivityChange((isNowOnline) => {
      setOnline(isNowOnline);
      if (isNowOnline) {
        refreshBootstrap();
      }
    });

    const onFocus = () => refreshStickers();
    const onStorage = () => refreshStickers();
    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', onStorage);

    return () => {
      unsubConnectivity();
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onStorage);
    };
  }, [refreshBootstrap, refreshStickers]);

  const navigateTo = useCallback((nextView) => {
    triggerHaptic('selection');
    setActiveNav((current) => {
      if (current !== nextView) {
        setNavHistory((prev) => [...prev.slice(-10), nextView]);
      }
      return nextView;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openActivitiesTab = useCallback(
    (tabId) => {
      setActivitiesTab(tabId);
      navigateTo('activities');
    },
    [navigateTo],
  );

  // Android hardware back-button navigation stack for app views.
  useEffect(() => {
    const removeHandler = pushBackHandler(() => {
      if (activeGame) {
        // GameHost pushes its own higher-priority back handler.
        return false;
      }
      if (navHistory.length > 1) {
        const nextHistory = navHistory.slice(0, -1);
        const previousView = nextHistory[nextHistory.length - 1] || 'home';
        setNavHistory(nextHistory);
        setActiveNav(previousView);
        return true;
      }
      if (activeNav !== 'home') {
        setActiveNav('home');
        setNavHistory(['home']);
        return true;
      }
      return false;
    });

    return removeHandler;
  }, [activeGame, activeNav, navHistory]);

  const handleLaunchGame = useCallback((game) => {
    triggerHaptic('medium');
    setActiveGame(game);
  }, []);

  const handleCloseGame = useCallback(() => {
    setActiveGame(null);
    refreshStickers();
  }, [refreshStickers]);

  return (
    <div className="min-h-[100dvh] bg-parchment text-bark">
      {/* Desktop & Mobile Top Brand Header */}
      <header className="sticky top-0 z-30 border-b border-[#E3D7C3] bg-parchment/95 shadow-[0_2px_10px_rgba(43,29,20,0.04)] backdrop-blur-sm app-safe-top app-safe-x">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberlamp rounded-xl"
          >
            <img
              src={resolveAssetUrl('./assets/brand/logo-badge.svg')}
              alt=""
              className="h-9 w-9 shrink-0 rounded-xl border border-[#DDD0BA] bg-limestone p-1"
            />
            <div className="leading-tight">
              <span className="block font-story text-base font-bold text-bark sm:text-lg">
                {t('common.brand.name')}
              </span>
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-olive">
                {t('app.shell.brand_subtitle')}
              </span>
            </div>
          </button>

          {/* Desktop Navigation Bar */}
          <nav aria-label={t('app.shell.nav_primary_aria')} className="hidden items-center gap-2 md:flex">
            {NAV_ITEMS.map(({ id, Icon }) => {
              const isActive = activeNav === id;
              const label = t(`app.shell.nav.${id}`);
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`nav-desktop-${id}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(id)}
                  className={`storybook-btn inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-sm font-extrabold ${
                    isActive
                      ? 'bg-amberlamp text-bark'
                      : 'bg-surface text-bark hover:bg-limestone'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Gentle Connectivity Pill */}
          <div
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-bark/10/10 px-2.5 py-1 text-[11px] font-extrabold ${
              online ? 'bg-olivelight text-bark' : 'bg-amberglow text-bark'
            }`}
            title={online ? t('app.shell.online_title') : t('app.shell.offline_title')}
          >
            {online ? (
              <Wifi className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-amberdeep" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{online ? t('app.shell.online') : t('app.shell.offline_ready')}</span>
          </div>
        </div>
      </header>

      {/* Main View Content */}
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8 app-main-pad app-safe-x">
        {activeNav === 'home' ? (
          <HomeView
            stickerBook={stickerBook}
            onNavigate={navigateTo}
            onOpenActivitiesTab={openActivitiesTab}
            onLaunchGame={handleLaunchGame}
          />
        ) : null}

        {activeNav === 'games' ? (
          <GamesView
            stickerBook={stickerBook}
            onLaunchGame={handleLaunchGame}
            onOpenParents={() => navigateTo('parents')}
            onOpenStickerAlbum={() => openActivitiesTab('sticker-album')}
          />
        ) : null}

        {activeNav === 'activities' ? (
          <ActivitiesView
            activeTab={activitiesTab}
            onSelectTab={setActivitiesTab}
            stickerBook={stickerBook}
            onStickersChanged={refreshStickers}
            stories={catalog.stories}
            audioTracks={catalog.audioTracks}
            printables={catalog.printables}
          />
        ) : null}

        {activeNav === 'videos' ? (
          <VideosView episodes={catalog.episodes} />
        ) : null}

        {activeNav === 'parents' ? (
          <ParentsView
            stickerBook={stickerBook}
            onProgressSynced={refreshStickers}
            onCatalogRefresh={refreshBootstrap}
          />
        ) : null}
      </main>

      {/* Mobile Bottom Tab Bar with safe-area-inset-bottom */}
      <nav
        aria-label={t('app.shell.nav_mobile_aria')}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E3D7C3] bg-parchment/95 shadow-[0_-4px_16px_rgba(43,29,20,0.05)] backdrop-blur-sm md:hidden app-safe-bottom app-safe-x"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1 px-2 pt-2">
          {NAV_ITEMS.map(({ id, Icon }) => {
            const isActive = activeNav === id;
            const label = t(`app.shell.nav.${id}`);
            return (
              <button
                key={id}
                type="button"
                data-testid={`nav-mobile-${id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => navigateTo(id)}
                className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl border px-1 py-1.5 text-[11px] font-extrabold transition ${
                  isActive
                    ? 'border-[#C98A2E] bg-amberlamp text-bark shadow-[0_2px_0_#B87B22]'
                    : 'border-transparent text-barksoft hover:bg-limestone'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-full truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Full-Viewport Game Host */}
      {activeGame ? (
        <GameHost game={activeGame} onClose={handleCloseGame} />
      ) : null}
    </div>
  );
}
