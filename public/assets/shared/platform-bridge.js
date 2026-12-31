/**
 * Shared Platform Bridge for The Light of the World Gospel.
 *
 * Zero-dependency ES6 module working identically on Web (Laravel/Hostinger + PWA)
 * and inside a Capacitor Android/iOS WebView.
 *
 * COPPA / PIPEDA: No third-party trackers, no ad SDKs, no ungated external links.
 */

const YOUTUBE_IFRAME_API_SRC = 'https://www.youtube.com/iframe_api';

const backHandlers = [];
let androidUxInitialized = false;
let backListenerRegistered = false;
let audioUnlockInitialized = false;
let audioUnlocked = false;
let youtubeApiPromise = null;

function hasWindow() {
  return typeof window !== 'undefined';
}

function hasDocument() {
  return typeof document !== 'undefined';
}

function getCapacitor() {
  if (!hasWindow()) {
    return null;
  }
  return window.Capacitor || null;
}

/**
 * Returns true when running inside a native Capacitor Android/iOS shell.
 *
 * @returns {boolean}
 */
export function isNativeApp() {
  if (!hasWindow()) {
    return false;
  }

  const cap = getCapacitor();
  if (cap) {
    if (typeof cap.isNativePlatform === 'function') {
      try {
        return Boolean(cap.isNativePlatform());
      } catch {
        // Fallback below.
      }
    }
    if (typeof cap.getPlatform === 'function') {
      try {
        const p = String(cap.getPlatform()).toLowerCase();
        if (p === 'android' || p === 'ios') {
          return true;
        }
      } catch {
        // Fallback below.
      }
    }
  }

  const protocol = window.location?.protocol || '';
  return protocol === 'capacitor:';
}

/**
 * Detects the active runtime platform.
 *
 * @returns {'android' | 'ios' | 'web'}
 */
export function getPlatform() {
  if (!hasWindow()) {
    return 'web';
  }

  const cap = getCapacitor();
  if (cap && typeof cap.getPlatform === 'function') {
    try {
      const platform = String(cap.getPlatform()).toLowerCase();
      if (platform === 'android' || platform === 'ios') {
        return platform;
      }
      if (platform === 'web') {
        return 'web';
      }
    } catch {
      // Fallback below.
    }
  }

  if (isNativeApp()) {
    const ua = typeof navigator !== 'undefined' ? String(navigator.userAgent || '') : '';
    if (/iphone|ipad|ipod/i.test(ua)) {
      return 'ios';
    }
    return 'android';
  }

  return 'web';
}

/**
 * Returns current browser/device online connectivity state.
 *
 * @returns {boolean}
 */
export function isOnline() {
  if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
    return navigator.onLine;
  }
  return true;
}

/**
 * Subscribes to online/offline connectivity transitions.
 *
 * @param {(online: boolean) => void} cb
 * @returns {() => void} Unsubscribe function
 */
export function onConnectivityChange(cb) {
  if (typeof cb !== 'function' || !hasWindow()) {
    return () => {};
  }

  const notify = () => {
    try {
      cb(isOnline());
    } catch {
      // Keep event listeners resilient.
    }
  };

  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);

  return () => {
    window.removeEventListener('online', notify);
    window.removeEventListener('offline', notify);
  };
}

/**
 * Resolves a relative asset path (`./assets/...` or `/assets/...` or `assets/...`)
 * safely across Capacitor bundles, static/subfolder SPA hosting, and nested Laravel routes.
 *
 * Returns a resolved URL string so dynamic `import()`, `<img src>`, `<link href>`,
 * and `<audio src>` all work even from nested bundle chunks (e.g. `app-dist/assets/*.js`).
 *
 * @param {string} relativePath
 * @returns {string}
 */
export function resolveAssetUrl(relativePath) {
  if (typeof relativePath !== 'string' || relativePath.trim() === '') {
    return '';
  }

  const trimmed = relativePath.trim();

  // Pass through fully-qualified or data/blob URLs untouched.
  if (/^(https?:|data:|blob:|capacitor:|file:)/i.test(trimmed)) {
    return trimmed;
  }

  const cleanPath = trimmed.replace(/^(?:\.\/)+/, '').replace(/^\/+/, '');

  if (hasWindow() && typeof window.__LOTW_ASSET_BASE__ === 'string' && window.__LOTW_ASSET_BASE__.trim() !== '') {
    const base = window.__LOTW_ASSET_BASE__.trim().replace(/\/+$/, '');
    return `${base}/${cleanPath}`;
  }

  if (!hasWindow() || !hasDocument()) {
    return `./${cleanPath}`;
  }

  const protocol = window.location?.protocol || '';
  const pathname = window.location?.pathname || '/';
  const isStaticBundle =
    isNativeApp() ||
    protocol === 'file:' ||
    protocol === 'capacitor:' ||
    window.__LOTW_STATIC_BUNDLE__ === true ||
    Boolean(document.querySelector('meta[name="lotw-static-bundle"]')) ||
    pathname === '/' ||
    pathname.endsWith('/') ||
    /\.html?$/i.test(pathname);

  try {
    if (isStaticBundle && document.baseURI) {
      return new URL(`./${cleanPath}`, document.baseURI).href;
    }

    if (window.location?.origin && window.location.origin !== 'null') {
      return new URL(`/${cleanPath}`, `${window.location.origin}/`).href;
    }
  } catch {
    // Fallback below.
  }

  return isStaticBundle ? `./${cleanPath}` : `/${cleanPath}`;
}

/**
 * Extracts and validates a YouTube video ID from an ID or YouTube URL.
 *
 * @param {string} input
 * @returns {string}
 */
export function extractYouTubeId(input) {
  if (typeof input !== 'string') {
    return '';
  }
  const trimmed = input.trim();
  if (!trimmed) {
    return '';
  }

  if (/^[A-Za-z0-9_-]{6,20}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return /^[A-Za-z0-9_-]{6,20}$/.test(seg) ? seg : '';
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[A-Za-z0-9_-]{6,20}$/.test(vParam)) {
        return vParam;
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
        return /^[A-Za-z0-9_-]{6,20}$/.test(parts[1]) ? parts[1] : '';
      }
    }
  } catch {
    // Not a valid URL.
  }

  return '';
}

/**
 * Loads the official YouTube IFrame Player API once and resolves with `window.YT`.
 *
 * @param {{ timeoutMs?: number }} [options]
 * @returns {Promise<any>}
 */
export function loadYouTubeIframeApi({ timeoutMs = 8000 } = {}) {
  if (!hasWindow() || !hasDocument()) {
    return Promise.reject(new Error('YouTube IFrame API requires a browser environment.'));
  }

  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }

  if (!isOnline()) {
    return Promise.reject(new Error('Cannot load YouTube IFrame API while offline.'));
  }

  if (youtubeApiPromise) {
    return youtubeApiPromise;
  }

  youtubeApiPromise = new Promise((resolve, reject) => {
    let settled = false;
    const finishResolve = (yt) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timerId);
      resolve(yt);
    };
    const finishReject = (err) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timerId);
      youtubeApiPromise = null;
      reject(err);
    };

    const timerId = setTimeout(() => {
      finishReject(new Error('Timed out loading YouTube IFrame API.'));
    }, Math.max(1000, Number(timeoutMs) || 8000));

    const previousReady = typeof window.onYouTubeIframeAPIReady === 'function'
      ? window.onYouTubeIframeAPIReady
      : null;

    window.onYouTubeIframeAPIReady = () => {
      if (previousReady) {
        try {
          previousReady();
        } catch {
          // Ignore errors from any prior listener.
        }
      }
      if (window.YT && typeof window.YT.Player === 'function') {
        finishResolve(window.YT);
      } else {
        finishReject(new Error('YouTube IFrame API initialized without YT.Player.'));
      }
    };

    const existingScript = document.querySelector(`script[src="${YOUTUBE_IFRAME_API_SRC}"]`);
    if (existingScript) {
      if (window.YT && typeof window.YT.Player === 'function') {
        finishResolve(window.YT);
      }
      return;
    }

    const script = document.createElement('script');
    script.src = YOUTUBE_IFRAME_API_SRC;
    script.async = true;
    script.referrerPolicy = 'strict-origin-when-cross-origin';
    script.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    script.onerror = () => {
      finishReject(new Error('Failed to load YouTube IFrame API script.'));
    };

    const target = document.head || document.body || document.documentElement;
    target.appendChild(script);
  });

  return youtubeApiPromise;
}

/**
 * Mounts an official YouTube IFrame Player into `containerEl` with strict
 * `referrerPolicy="strict-origin-when-cross-origin"` and proper `origin`
 * so views count reliably on both web and Capacitor Android WebView.
 *
 * Falls back cleanly to the mounted iframe when the JS API script is slow or unreachable.
 *
 * @param {HTMLElement} containerEl
 * @param {string} youtubeId
 * @param {{
 *   title?: string,
 *   onStateChange?: (event: any) => void,
 *   onError?: (event: any) => void,
 *   onReady?: (event: any) => void,
 *   autoplay?: boolean
 * }} [options]
 * @returns {{
 *   iframe: HTMLIFrameElement | null,
 *   getPlayer: () => any,
 *   play: () => void,
 *   pause: () => void,
 *   destroy: () => void
 * }}
 */
export function mountYouTubePlayer(
  containerEl,
  youtubeId,
  { title = 'Video Episode', onStateChange, onError, onReady, autoplay = false } = {},
) {
  const noopHandle = {
    iframe: null,
    getPlayer: () => null,
    play: () => {},
    pause: () => {},
    destroy: () => {},
  };

  if (!hasWindow() || !hasDocument() || !containerEl) {
    return noopHandle;
  }

  const cleanId = extractYouTubeId(youtubeId);
  if (!cleanId) {
    if (typeof onError === 'function') {
      try {
        onError({ code: 'invalid_youtube_id', message: 'Invalid YouTube video ID.' });
      } catch {
        // Ignore callback errors.
      }
    }
    return noopHandle;
  }

  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    enablejsapi: '1',
  });

  const protocol = window.location?.protocol || '';
  const origin = window.location?.origin || '';
  if ((protocol === 'http:' || protocol === 'https:') && origin && origin !== 'null') {
    params.set('origin', origin);
  }

  if (autoplay) {
    params.set('autoplay', '1');
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cleanId)}?${params.toString()}`;

  // Clear previous children safely.
  while (containerEl.firstChild) {
    containerEl.removeChild(containerEl.firstChild);
  }

  const iframe = document.createElement('iframe');
  iframe.id = `lotw-yt-player-${cleanId}-${Math.random().toString(36).slice(2, 8)}`;
  iframe.title = String(title || 'Video Episode');
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.allowFullscreen = true;
  iframe.setAttribute('allowfullscreen', '');
  iframe.setAttribute('frameborder', '0');
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = '0';
  iframe.style.display = 'block';
  iframe.src = embedUrl;

  containerEl.appendChild(iframe);

  let player = null;
  let destroyed = false;

  if (isOnline()) {
    loadYouTubeIframeApi()
      .then((YT) => {
        if (destroyed || !iframe.isConnected || !YT || typeof YT.Player !== 'function') {
          return;
        }
        try {
          player = new YT.Player(iframe, {
            events: {
              onReady: (event) => {
                if (!destroyed && typeof onReady === 'function') {
                  onReady(event);
                }
              },
              onStateChange: (event) => {
                if (!destroyed && typeof onStateChange === 'function') {
                  onStateChange(event);
                }
              },
              onError: (event) => {
                if (!destroyed && typeof onError === 'function') {
                  onError(event);
                }
              },
            },
          });
        } catch {
          // Keep clean iframe fallback active.
        }
      })
      .catch(() => {
        // Keep clean iframe fallback active without throwing.
      });
  }

  return {
    iframe,
    getPlayer: () => player,
    play: () => {
      try {
        player?.playVideo?.();
      } catch {
        // Ignore if player not yet attached.
      }
    },
    pause: () => {
      try {
        player?.pauseVideo?.();
      } catch {
        // Ignore if player not yet attached.
      }
    },
    destroy: () => {
      destroyed = true;
      if (player && typeof player.destroy === 'function') {
        try {
          player.destroy();
        } catch {
          // Ignore teardown errors.
        }
      }
      player = null;
      if (iframe.parentNode === containerEl) {
        containerEl.removeChild(iframe);
      }
    },
  };
}

/**
 * Opens an external YouTube watch link ONLY when the math Parental Gate has been passed.
 * Strictly refuses to open if `parentalGatePassed !== true` (COPPA/PIPEDA safety).
 *
 * @param {string} youtubeId
 * @param {{ parentalGatePassed?: boolean }} [options]
 * @returns {{ ok: boolean, reason?: string, url?: string }}
 */
export function openExternalYouTube(youtubeId, { parentalGatePassed = false } = {}) {
  if (parentalGatePassed !== true) {
    return {
      ok: false,
      reason: 'parental_gate_required',
    };
  }

  const cleanId = extractYouTubeId(youtubeId);
  if (!cleanId) {
    return {
      ok: false,
      reason: 'invalid_youtube_id',
    };
  }

  const url = `https://www.youtube.com/watch?v=${encodeURIComponent(cleanId)}`;

  if (hasWindow()) {
    const capBrowser = getCapacitor()?.Plugins?.Browser;
    if (capBrowser && typeof capBrowser.open === 'function') {
      try {
        capBrowser.open({ url });
        return { ok: true, url };
      } catch {
        // Fallback to window.open below.
      }
    }

    if (typeof window.open === 'function') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  return { ok: true, url };
}

/**
 * Pushes a hardware Back-button handler onto the LIFO stack.
 * Handlers should return `true` if they consumed the back press (e.g. closed a modal or game).
 *
 * @param {() => (boolean | void)} fn
 * @returns {() => void} Disposer function that removes this handler
 */
export function pushBackHandler(fn) {
  if (typeof fn !== 'function') {
    return () => {};
  }
  backHandlers.push(fn);
  return () => popBackHandler(fn);
}

/**
 * Removes a hardware Back-button handler from the LIFO stack.
 * If `fn` is omitted, pops the top-most handler.
 *
 * @param {Function} [fn]
 * @returns {boolean} True if a handler was removed
 */
export function popBackHandler(fn) {
  if (backHandlers.length === 0) {
    return false;
  }
  if (!fn) {
    backHandlers.pop();
    return true;
  }
  for (let i = backHandlers.length - 1; i >= 0; i -= 1) {
    if (backHandlers[i] === fn) {
      backHandlers.splice(i, 1);
      return true;
    }
  }
  return false;
}

function dispatchHardwareBack({ canGoBack = false } = {}) {
  for (let i = backHandlers.length - 1; i >= 0; i -= 1) {
    const handler = backHandlers[i];
    try {
      const handled = handler();
      if (handled === true) {
        return true;
      }
    } catch {
      // Continue down stack if a handler throws.
    }
  }

  if (canGoBack && hasWindow() && window.history && typeof window.history.back === 'function') {
    window.history.back();
    return true;
  }

  const appPlugin = getCapacitor()?.Plugins?.App;
  if (appPlugin && typeof appPlugin.exitApp === 'function') {
    try {
      appPlugin.exitApp();
    } catch {
      // Ignore exit errors.
    }
  }
  return false;
}

/**
 * Installs a lightweight first-touch / first-key Web Audio API & HTML5 Audio unlocker
 * for Android WebView and mobile Safari/Chrome autoplay policies.
 *
 * @returns {() => void} Cleanup function
 */
export function initFirstTouchAudioUnlock() {
  if (!hasWindow() || audioUnlockInitialized) {
    return () => {};
  }

  audioUnlockInitialized = true;

  const unlock = () => {
    if (audioUnlocked) {
      cleanup();
      return;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = window.__LOTW_SHARED_AUDIO_CTX__ || new AudioCtx();
        window.__LOTW_SHARED_AUDIO_CTX__ = ctx;
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
          ctx.resume().catch(() => {});
        }
        try {
          const buffer = ctx.createBuffer(1, 1, 22050);
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          source.start(0);
        } catch {
          // Ignore silent buffer start issues.
        }
      }
    } catch {
      // AudioContext unavailable; proceed gracefully.
    }

    audioUnlocked = true;
    window.__LOTW_AUDIO_UNLOCKED__ = true;

    try {
      window.dispatchEvent(new CustomEvent('lotw:audio-unlocked'));
    } catch {
      // Ignore CustomEvent issues in restricted runtimes.
    }

    cleanup();
  };

  const cleanup = () => {
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('touchstart', unlock, true);
    window.removeEventListener('keydown', unlock, true);
  };

  window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  window.addEventListener('touchstart', unlock, { capture: true, passive: true });
  window.addEventListener('keydown', unlock, { capture: true, passive: true });

  return cleanup;
}

/**
 * Initializes Android/Capacitor UX integration:
 * - Applies safe-area CSS custom properties (`--lotw-safe-top`, `--lotw-safe-bottom`, etc.)
 * - Configures Capacitor StatusBar & hides SplashScreen cleanly when available
 * - Registers hardware Back button LIFO handler stack
 * - Installs first-touch Web Audio / MP3 unlocker
 *
 * @param {{ statusBarColor?: string, darkIcons?: boolean }} [options]
 * @returns {{ platform: 'android' | 'ios' | 'web', isNative: boolean }}
 */
export function initAndroidUx({ statusBarColor = '#FAF5EA', darkIcons = true } = {}) {
  const platform = getPlatform();
  const native = isNativeApp();

  if (hasDocument()) {
    const root = document.documentElement;
    root.style.setProperty('--lotw-safe-top', 'env(safe-area-inset-top, 0px)');
    root.style.setProperty('--lotw-safe-bottom', 'env(safe-area-inset-bottom, 0px)');
    root.style.setProperty('--lotw-safe-left', 'env(safe-area-inset-left, 0px)');
    root.style.setProperty('--lotw-safe-right', 'env(safe-area-inset-right, 0px)');
    root.dataset.lotwPlatform = platform;
    root.dataset.lotwNative = native ? 'true' : 'false';
  }

  initFirstTouchAudioUnlock();

  if (androidUxInitialized) {
    return { platform, isNative: native };
  }
  androidUxInitialized = true;

  const plugins = getCapacitor()?.Plugins;
  if (plugins) {
    // Configure StatusBar cleanly if plugin is installed.
    const statusBar = plugins.StatusBar;
    if (statusBar) {
      Promise.resolve()
        .then(async () => {
          if (typeof statusBar.setOverlaysWebView === 'function') {
            await statusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
          }
          if (typeof statusBar.setBackgroundColor === 'function' && statusBarColor) {
            await statusBar.setBackgroundColor({ color: statusBarColor }).catch(() => {});
          }
          if (typeof statusBar.setStyle === 'function') {
            // In Capacitor StatusBar: 'LIGHT' renders dark icons on light backgrounds.
            await statusBar.setStyle({ style: darkIcons ? 'LIGHT' : 'DARK' }).catch(() => {});
          }
        })
        .catch(() => {});
    }

    // Hide SplashScreen once app shell initializes.
    const splashScreen = plugins.SplashScreen;
    if (splashScreen && typeof splashScreen.hide === 'function') {
      Promise.resolve()
        .then(() => splashScreen.hide())
        .catch(() => {});
    }

    // Register Android hardware back button listener once.
    const appPlugin = plugins.App;
    if (!backListenerRegistered && appPlugin && typeof appPlugin.addListener === 'function') {
      backListenerRegistered = true;
      try {
        appPlugin.addListener('backButton', (event) => {
          dispatchHardwareBack({ canGoBack: Boolean(event?.canGoBack) });
        });
      } catch {
        backListenerRegistered = false;
      }
    }
  }

  return { platform, isNative: native };
}

/**
 * Triggers subtle optional haptic feedback via Capacitor Haptics plugin on native devices.
 * Safe no-op on web browsers.
 *
 * @param {'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning' | 'error'} [style='light']
 * @returns {Promise<boolean>}
 */
export async function triggerHaptic(style = 'light') {
  if (!isNativeApp()) {
    return false;
  }

  const haptics = getCapacitor()?.Plugins?.Haptics;
  if (!haptics) {
    return false;
  }

  try {
    const normalized = String(style || 'light').toLowerCase();
    if (normalized === 'selection' && typeof haptics.selectionChanged === 'function') {
      await haptics.selectionChanged();
      return true;
    }

    if (
      (normalized === 'success' || normalized === 'warning' || normalized === 'error') &&
      typeof haptics.notification === 'function'
    ) {
      await haptics.notification({ type: normalized.toUpperCase() });
      return true;
    }

    if (typeof haptics.impact === 'function') {
      const impactMap = {
        light: 'LIGHT',
        medium: 'MEDIUM',
        heavy: 'HEAVY',
      };
      await haptics.impact({ style: impactMap[normalized] || 'LIGHT' });
      return true;
    }
  } catch {
    // Haptics are strictly optional UX polish.
  }

  return false;
}

function getNativeBillingPlugin() {
  const plugins = getCapacitor()?.Plugins;
  if (!plugins) {
    return null;
  }
  return (
    plugins.GooglePlayBilling ||
    plugins.Billing ||
    plugins.Purchases ||
    plugins.InAppPurchase ||
    null
  );
}

/**
 * Native hook for initiating a Google Play Billing purchase on Android.
 * Detects an installed native billing plugin or returns a structured ready/pending response.
 *
 * @param {string} planId
 * @returns {Promise<{ ok: boolean, status: string, provider: string, planId: string, result?: any, message?: string }>}
 */
export async function purchaseGooglePlayPlan(planId) {
  const cleanPlanId = String(planId || '').trim();
  if (!cleanPlanId) {
    return {
      ok: false,
      status: 'invalid_plan',
      provider: isNativeApp() ? 'google_play' : 'web',
      planId: '',
      message: 'A valid plan ID is required.',
    };
  }

  if (!isNativeApp()) {
    return {
      ok: false,
      status: 'unsupported_platform',
      provider: 'web',
      planId: cleanPlanId,
      message: 'Google Play Billing is only available in the Android app.',
    };
  }

  const billing = getNativeBillingPlugin();
  if (!billing) {
    return {
      ok: false,
      status: 'pending_native_billing',
      provider: 'google_play',
      planId: cleanPlanId,
      message: 'Google Play Billing hook is ready; native billing plugin will be enabled at launch paywall activation.',
    };
  }

  try {
    let result = null;
    if (typeof billing.purchaseProduct === 'function') {
      result = await billing.purchaseProduct({ productId: cleanPlanId });
    } else if (typeof billing.purchase === 'function') {
      result = await billing.purchase({ productId: cleanPlanId });
    } else if (typeof billing.purchasePackage === 'function') {
      result = await billing.purchasePackage({ productId: cleanPlanId });
    } else {
      return {
        ok: false,
        status: 'pending_native_billing',
        provider: 'google_play',
        planId: cleanPlanId,
        message: 'Native billing plugin does not expose a recognized purchase method.',
      };
    }

    return {
      ok: true,
      status: 'purchased',
      provider: 'google_play',
      planId: cleanPlanId,
      result,
    };
  } catch (error) {
    return {
      ok: false,
      status: 'purchase_failed',
      provider: 'google_play',
      planId: cleanPlanId,
      message: error?.message || 'Unable to complete Google Play purchase.',
    };
  }
}

/**
 * Native hook for restoring existing Google Play Billing purchases on Android.
 *
 * @returns {Promise<{ ok: boolean, status: string, provider: string, purchases: any[], message?: string }>}
 */
export async function restoreGooglePlayPurchases() {
  if (!isNativeApp()) {
    return {
      ok: false,
      status: 'unsupported_platform',
      provider: 'web',
      purchases: [],
      message: 'Google Play purchase restoration is only available in the Android app.',
    };
  }

  const billing = getNativeBillingPlugin();
  if (!billing) {
    return {
      ok: false,
      status: 'pending_native_billing',
      provider: 'google_play',
      purchases: [],
      message: 'Google Play Billing restore hook is ready; no native billing plugin installed yet.',
    };
  }

  try {
    let response = null;
    if (typeof billing.restorePurchases === 'function') {
      response = await billing.restorePurchases();
    } else if (typeof billing.queryPurchases === 'function') {
      response = await billing.queryPurchases();
    } else if (typeof billing.getPurchases === 'function') {
      response = await billing.getPurchases();
    } else {
      return {
        ok: false,
        status: 'pending_native_billing',
        provider: 'google_play',
        purchases: [],
        message: 'Native billing plugin does not expose a recognized restore method.',
      };
    }

    const purchases = Array.isArray(response)
      ? response
      : Array.isArray(response?.purchases)
        ? response.purchases
        : [];

    return {
      ok: true,
      status: 'restored',
      provider: 'google_play',
      purchases,
    };
  } catch (error) {
    return {
      ok: false,
      status: 'restore_failed',
      provider: 'google_play',
      purchases: [],
      message: error?.message || 'Unable to restore Google Play purchases.',
    };
  }
}

let socialLoginInitializedForClient = null;

/**
 * Reads a secret value from Android Keystore / iOS Keychain on native apps,
 * or falls back to localStorage on web.
 *
 * @param {string} key
 * @returns {Promise<string | null>}
 */
export async function secureStorageGet(key) {
  const cleanKey = String(key || '').trim();
  if (!cleanKey) {
    return null;
  }

  if (isNativeApp()) {
    const plugin = getCapacitor()?.Plugins?.SecureStorage;
    if (plugin) {
      try {
        if (typeof plugin.getItem === 'function') {
          return await plugin.getItem(cleanKey);
        }
        if (typeof plugin.get === 'function') {
          const res = await plugin.get(cleanKey);
          return typeof res === 'string' ? res : res?.value ?? null;
        }
      } catch {
        return null;
      }
    }
  }

  try {
    return hasWindow() && window.localStorage ? window.localStorage.getItem(cleanKey) : null;
  } catch {
    return null;
  }
}

/**
 * Stores a secret value in Android Keystore / iOS Keychain on native apps,
 * or falls back to localStorage on web.
 *
 * @param {string} key
 * @param {string} value
 * @returns {Promise<boolean>}
 */
export async function secureStorageSet(key, value) {
  const cleanKey = String(key || '').trim();
  if (!cleanKey) {
    return false;
  }

  const strValue = String(value ?? '');

  if (isNativeApp()) {
    const plugin = getCapacitor()?.Plugins?.SecureStorage;
    if (plugin) {
      try {
        if (typeof plugin.setItem === 'function') {
          await plugin.setItem(cleanKey, strValue);
          return true;
        }
        if (typeof plugin.set === 'function') {
          await plugin.set(cleanKey, strValue);
          return true;
        }
      } catch {
        return false;
      }
    }
  }

  try {
    if (hasWindow() && window.localStorage) {
      window.localStorage.setItem(cleanKey, strValue);
      return true;
    }
  } catch {
    // Ignore storage errors.
  }
  return false;
}

/**
 * Removes a secret value from Android Keystore / iOS Keychain on native apps,
 * or falls back to localStorage on web.
 *
 * @param {string} key
 * @returns {Promise<boolean>}
 */
export async function secureStorageRemove(key) {
  const cleanKey = String(key || '').trim();
  if (!cleanKey) {
    return false;
  }

  if (isNativeApp()) {
    const plugin = getCapacitor()?.Plugins?.SecureStorage;
    if (plugin) {
      try {
        if (typeof plugin.removeItem === 'function') {
          await plugin.removeItem(cleanKey);
          return true;
        }
        if (typeof plugin.remove === 'function') {
          await plugin.remove(cleanKey);
          return true;
        }
      } catch {
        return false;
      }
    }
  }

  try {
    if (hasWindow() && window.localStorage) {
      window.localStorage.removeItem(cleanKey);
      return true;
    }
  } catch {
    // Ignore storage errors.
  }
  return false;
}

/**
 * Launches native Android Credential Manager Google Sign-In via
 * `@capgo/capacitor-social-login` (never uses WebView OAuth popups).
 *
 * @param {{ webClientId: string, nonce: string }} params
 * @returns {Promise<{ ok: boolean, idToken?: string, code?: string, message?: string }>}
 */
export async function nativeGoogleSignIn({ webClientId, nonce } = {}) {
  const cleanClientId = String(webClientId || '').trim();
  const cleanNonce = String(nonce || '').trim();

  if (!isNativeApp()) {
    return {
      ok: false,
      code: 'UNSUPPORTED_PLATFORM',
      message: 'Native Google Sign-In is only available inside the mobile app.',
    };
  }

  if (!cleanClientId || !cleanNonce) {
    return {
      ok: false,
      code: 'INVALID_PARAMS',
      message: 'Google Sign-In is not configured right now.',
    };
  }

  const socialLogin = getCapacitor()?.Plugins?.SocialLogin;
  if (!socialLogin || typeof socialLogin.initialize !== 'function' || typeof socialLogin.login !== 'function') {
    return {
      ok: false,
      code: 'PLUGIN_UNAVAILABLE',
      message: 'Google Sign-In is not available in this app build yet.',
    };
  }

  try {
    if (socialLoginInitializedForClient !== cleanClientId) {
      await socialLogin.initialize({
        google: {
          webClientId: cleanClientId,
          mode: 'online',
        },
      });
      socialLoginInitializedForClient = cleanClientId;
    }

    const response = await socialLogin.login({
      provider: 'google',
      options: {
        scopes: ['openid', 'email', 'profile'],
        nonce: cleanNonce,
        style: 'standard',
        filterByAuthorizedAccounts: false,
        autoSelectEnabled: false,
      },
    });

    const idToken = response?.result?.idToken || response?.idToken || null;
    if (!idToken || typeof idToken !== 'string') {
      return {
        ok: false,
        code: 'MISSING_ID_TOKEN',
        message: 'Could not retrieve Google sign-in token. Please try again.',
      };
    }

    return { ok: true, idToken };
  } catch (error) {
    const rawMessage = String(error?.message || '').toLowerCase();
    if (rawMessage.includes('cancel') || rawMessage.includes('dismiss')) {
      return { ok: false, code: 'CANCELLED', message: 'Google sign-in was cancelled.' };
    }
    return {
      ok: false,
      code: 'NATIVE_GOOGLE_ERROR',
      message: 'Could not complete Google sign-in right now. Please try again.',
    };
  }
}

/**
 * Clears native Google Credential Manager state on sign-out.
 *
 * @returns {Promise<void>}
 */
export async function nativeGoogleSignOut() {
  if (!isNativeApp()) {
    return;
  }

  const socialLogin = getCapacitor()?.Plugins?.SocialLogin;
  if (!socialLogin || typeof socialLogin.logout !== 'function') {
    return;
  }

  try {
    await socialLogin.logout({ provider: 'google' });
  } catch {
    // Clearing native credential state is best-effort.
  }
}

export const platformBridge = {
  isNativeApp,
  getPlatform,
  isOnline,
  onConnectivityChange,
  resolveAssetUrl,
  extractYouTubeId,
  loadYouTubeIframeApi,
  mountYouTubePlayer,
  openExternalYouTube,
  pushBackHandler,
  popBackHandler,
  initFirstTouchAudioUnlock,
  initAndroidUx,
  triggerHaptic,
  purchaseGooglePlayPlan,
  restoreGooglePlayPurchases,
  secureStorageGet,
  secureStorageSet,
  secureStorageRemove,
  nativeGoogleSignIn,
  nativeGoogleSignOut,
};

export default platformBridge;
