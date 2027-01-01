import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { apiClient } from '@shared/api-client.js';
import {
  pushBackHandler,
  resolveAssetUrl,
  triggerHaptic,
} from '@shared/platform-bridge.js';
import { useAppI18n } from '../lib/i18n.jsx';

export default function GameHost({ game, onClose }) {
  const { locale, t, messages } = useAppI18n();
  const containerRef = useRef(null);
  const [loadError, setLoadError] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const closingRef = useRef(false);

  const handleExit = useCallback(() => {
    if (closingRef.current) {
      return;
    }
    closingRef.current = true;
    triggerHaptic('light');

    // Silently sync progress & stickers if a parent account is signed in.
    if (apiClient.getToken()) {
      apiClient.syncProgress().catch(() => {});
    }

    if (typeof onClose === 'function') {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (!game) {
      return undefined;
    }

    closingRef.current = false;
    setLoadError(false);
    setIsReady(false);

    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;

    html.classList.add('lotw-game-locked', game.bodyClass);
    body.classList.add('lotw-game-locked', game.bodyClass);
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    // Load game stylesheet via resolved relative asset URL.
    const cssHref = resolveAssetUrl(game.cssPath);
    const linkId = `lotw-game-css-${game.slug}`;
    let styleLink = document.getElementById(linkId);
    let createdLink = false;
    if (!styleLink) {
      styleLink = document.createElement('link');
      styleLink.id = linkId;
      styleLink.rel = 'stylesheet';
      styleLink.href = cssHref;
      document.head.appendChild(styleLink);
      createdLink = true;
    } else if (styleLink.getAttribute('href') !== cssHref) {
      styleLink.setAttribute('href', cssHref);
    }

    // Register Android hardware back-button handler.
    const removeBackHandler = pushBackHandler(() => {
      handleExit();
      return true;
    });

    let cancelled = false;
    let gameInstance = null;

    async function bootGame() {
      try {
        const moduleUrl = resolveAssetUrl(game.modulePath);
        const mod = await import(/* @vite-ignore */ moduleUrl);
        if (cancelled || !containerRef.current) {
          return;
        }

        const mountFn = mod?.[game.mountExport];
        if (typeof mountFn !== 'function') {
          throw new Error(`Expected export ${game.mountExport} in ${moduleUrl}`);
        }

        // Clear loading placeholder before mounting game DOM.
        containerRef.current.innerHTML = '';

        gameInstance = mountFn(containerRef.current, {
          initialLevel: 1,
          backUrl: '#games',
          onNavigateBack: () => handleExit(),
          locale,
          t,
          messages,
        });

        setIsReady(true);
        triggerHaptic('selection');
      } catch (error) {
        console.error(`Failed to mount game "${game.slug}":`, error);
        if (!cancelled) {
          setLoadError(true);
        }
      }
    }

    bootGame();

    return () => {
      cancelled = true;
      removeBackHandler();

      if (gameInstance && typeof gameInstance.destroy === 'function') {
        try {
          gameInstance.destroy();
        } catch {
          // Ensure clean teardown even if a game throws on destroy.
        }
      }

      if (createdLink && styleLink && styleLink.parentNode) {
        styleLink.parentNode.removeChild(styleLink);
      }

      html.classList.remove('lotw-game-locked', game.bodyClass);
      body.classList.remove('lotw-game-locked', game.bodyClass);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;

      // Sync any progress earned during this play session.
      if (apiClient.getToken()) {
        apiClient.syncProgress().catch(() => {});
      }
    };
  }, [game, handleExit, locale, messages, t]);

  if (!game) {
    return null;
  }

  return (
    <div
      className="game-host-viewport"
      role="dialog"
      aria-modal="true"
      aria-label={game.title}
      data-testid={`game-host-${game.slug}`}
    >
      <div ref={containerRef} className="game-host-mount" />

      {!isReady && !loadError ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-parchment p-6 text-center text-bark">
          <div className="storybook-card max-w-sm space-y-3 rounded-3xl bg-limestone p-7">
            <p className="font-story text-2xl font-bold text-bark">{game.title}</p>
            <p className="text-sm font-bold text-barksoft">
              {t('adventures.host.loading')}
            </p>
          </div>
        </div>
      ) : null}

      {loadError ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-parchment p-6 text-center text-bark">
          <div className="storybook-card max-w-md space-y-4 rounded-3xl bg-limestone p-8">
            <h2 className="font-story text-2xl font-bold text-bark">
              {t('adventures.host.error_title')}
            </h2>
            <p className="text-sm font-semibold text-barksoft">
              {t('adventures.host.error_body', { title: game.title })}
            </p>
            <button
              type="button"
              onClick={handleExit}
              className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-amberlamp px-6 py-3 text-sm font-extrabold text-bark hover:bg-amberdeep"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('adventures.host.back_to_games')}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
