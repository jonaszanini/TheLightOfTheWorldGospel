/**
 * Shared Offline-First API Client for The Light of the World Gospel.
 *
 * Zero-dependency ES6 module working identically on Web (Laravel/Hostinger + PWA)
 * and inside a Capacitor Android/iOS WebView.
 *
 * COPPA / PIPEDA: Zero third-party trackers, zero ads, communicates strictly
 * with our own backend origin.
 */

import {
  LOCALE_STORAGE_KEY,
  normalizeLocale,
  readStoredLocale,
} from './i18n.js';
import {
  isNativeApp,
  isOnline,
  getPlatform,
  secureStorageGet,
  secureStorageSet,
  secureStorageRemove,
  nativeGoogleSignOut,
} from './platform-bridge.js';

export const DEFAULT_NATIVE_API_BASE = 'https://thelightoftheworldgospel.com';

export const STORAGE_KEYS = Object.freeze({
  API_BASE: 'lotw_app_api_base',
  AUTH_TOKEN: 'lotw_app_auth_token',
  AUTH_USER: 'lotw_app_auth_user',
  ENTITLEMENTS: 'lotw_app_entitlements',
  CACHE_PREFIX: 'lotw_app_cache_',
  STICKER_BOOK: 'lotw_sticker_book',
  GOOD_SHEPHERD_PROGRESS: 'lotw_good_shepherd_progress',
  BOAT_PEACE_PROGRESS: 'lotw_boat_peace_progress',
  FOLLOW_STAR_PROGRESS: 'lotw_follow_star_progress',
  HIDDEN_OBJECTS_PROGRESS: 'lotw_hidden_objects_progress',
  COLORING_PROGRESS: 'lotw_coloring_progress',
  FAMILY_QUIZ_PROGRESS: 'lotw_family_quiz_progress',
  STICKER_BOARD: 'lotw_sticker_board',
});

function resolveRequestLocale() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored && stored.trim() !== '') {
        return normalizeLocale(stored);
      }
    }
  } catch {
    // Ignore storage access restrictions.
  }

  try {
    if (typeof document !== 'undefined') {
      if (typeof document.cookie === 'string' && document.cookie !== '') {
        const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LOCALE_STORAGE_KEY}=([^;]+)`));
        if (match && match[1]) {
          return normalizeLocale(decodeURIComponent(match[1]));
        }
      }
      if (document.documentElement?.lang) {
        return normalizeLocale(document.documentElement.lang);
      }
    }
  } catch {
    // Ignore document access errors.
  }

  return readStoredLocale();
}

function getStorage(customStorage) {
  if (customStorage) {
    return customStorage;
  }
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function readRaw(storage, key) {
  if (!storage) {
    return null;
  }
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(storage, key, value) {
  if (!storage) {
    return false;
  }
  try {
    if (value === null || value === undefined) {
      storage.removeItem(key);
    } else {
      storage.setItem(key, String(value));
    }
    return true;
  } catch {
    return false;
  }
}

function readJson(storage, key, fallback = null) {
  const raw = readRaw(storage, key);
  if (!raw || raw.trim() === '') {
    return fallback;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(storage, key, value) {
  if (value === null || value === undefined) {
    return writeRaw(storage, key, null);
  }
  try {
    return writeRaw(storage, key, JSON.stringify(value));
  } catch {
    return false;
  }
}

function normalizeBaseUrl(url) {
  if (typeof url !== 'string') {
    return '';
  }
  const trimmed = url.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function detectDefaultBaseUrl(storage) {
  const windowBase =
    typeof window !== 'undefined' && typeof window.__LOTW_API_BASE__ === 'string'
      ? normalizeBaseUrl(window.__LOTW_API_BASE__)
      : '';
  const storedBase = normalizeBaseUrl(readRaw(storage, STORAGE_KEYS.API_BASE) || '');

  if (isNativeApp()) {
    return windowBase || storedBase || DEFAULT_NATIVE_API_BASE;
  }

  return windowBase || storedBase || '';
}

function normalizeStickerBook(raw) {
  const book = { unlocked: [], stickers: {} };
  if (!raw) {
    return book;
  }

  const unlockedSet = new Set();

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && item.trim() !== '') {
        const id = item.trim();
        unlockedSet.add(id);
        book.stickers[id] = {
          id,
          title: id,
          unlockedAt: null,
          levelsCompleted: [],
        };
      } else if (item && typeof item === 'object' && typeof item.id === 'string' && item.id.trim() !== '') {
        const id = item.id.trim();
        unlockedSet.add(id);
        book.stickers[id] = {
          id,
          title: typeof item.title === 'string' && item.title.trim() !== '' ? item.title : id,
          unlockedAt: typeof item.unlockedAt === 'string' ? item.unlockedAt : null,
          levelsCompleted: normalizePositiveIntArray(item.levelsCompleted),
        };
      }
    }
    book.unlocked = Array.from(unlockedSet);
    return book;
  }

  if (typeof raw === 'object') {
    const rawStickers =
      raw.stickers && typeof raw.stickers === 'object' && !Array.isArray(raw.stickers)
        ? raw.stickers
        : {};

    for (const [key, entry] of Object.entries(rawStickers)) {
      const id = typeof entry?.id === 'string' && entry.id.trim() !== '' ? entry.id.trim() : String(key || '').trim();
      if (!id) {
        continue;
      }
      unlockedSet.add(id);
      book.stickers[id] = {
        id,
        title: typeof entry?.title === 'string' && entry.title.trim() !== '' ? entry.title : id,
        unlockedAt: typeof entry?.unlockedAt === 'string' ? entry.unlockedAt : null,
        levelsCompleted: normalizePositiveIntArray(entry?.levelsCompleted),
      };
    }

    if (Array.isArray(raw.unlocked)) {
      for (const rawId of raw.unlocked) {
        if (typeof rawId !== 'string' || rawId.trim() === '') {
          continue;
        }
        const id = rawId.trim();
        unlockedSet.add(id);
        if (!book.stickers[id]) {
          book.stickers[id] = {
            id,
            title: id,
            unlockedAt: null,
            levelsCompleted: [],
          };
        }
      }
    }

    book.unlocked = Array.from(unlockedSet);
  }

  return book;
}

function normalizePositiveIntArray(list) {
  if (!Array.isArray(list)) {
    return [];
  }
  return Array.from(
    new Set(
      list
        .map((n) => Number(n))
        .filter((n) => Number.isFinite(n) && n > 0)
        .map((n) => Math.floor(n)),
    ),
  ).sort((a, b) => a - b);
}

function mergeStickerBooks(localRaw, remoteRaw) {
  const local = normalizeStickerBook(localRaw);
  const remote = normalizeStickerBook(remoteRaw);

  const unlockedSet = new Set([...local.unlocked, ...remote.unlocked]);
  const stickers = {};

  for (const id of unlockedSet) {
    const a = local.stickers[id];
    const b = remote.stickers[id];
    const levelsCompleted = normalizePositiveIntArray([
      ...(a?.levelsCompleted || []),
      ...(b?.levelsCompleted || []),
    ]);

    let unlockedAt = a?.unlockedAt || b?.unlockedAt || null;
    if (a?.unlockedAt && b?.unlockedAt) {
      unlockedAt = a.unlockedAt <= b.unlockedAt ? a.unlockedAt : b.unlockedAt;
    }

    stickers[id] = {
      id,
      title: (a?.title && a.title !== id ? a.title : null) || (b?.title && b.title !== id ? b.title : null) || a?.title || b?.title || id,
      unlockedAt,
      levelsCompleted,
    };
  }

  return {
    unlocked: Array.from(unlockedSet),
    stickers,
  };
}

function mergeGoodShepherdProgress(localRaw, remoteRaw) {
  const local = localRaw && typeof localRaw === 'object' ? localRaw : {};
  const remote = remoteRaw && typeof remoteRaw === 'object' ? remoteRaw : {};

  const completedLevels = normalizePositiveIntArray([
    ...(Array.isArray(local.completedLevels) ? local.completedLevels : []),
    ...(Array.isArray(remote.completedLevels) ? remote.completedLevels : []),
  ]);

  return {
    completedLevels,
    sequentialUnlock: Boolean(local.sequentialUnlock ?? remote.sequentialUnlock ?? false),
    minimapOpen: local.minimapOpen !== undefined ? local.minimapOpen !== false : remote.minimapOpen !== false,
    minimapHintSeen: Boolean(local.minimapHintSeen || remote.minimapHintSeen),
  };
}

function mergeStageStarsProgress(localRaw, remoteRaw) {
  const local = localRaw && typeof localRaw === 'object' ? localRaw : {};
  const remote = remoteRaw && typeof remoteRaw === 'object' ? remoteRaw : {};

  const localUnlocked = Number.isFinite(Number(local.unlockedUpTo)) ? Math.floor(Number(local.unlockedUpTo)) : 1;
  const remoteUnlocked = Number.isFinite(Number(remote.unlockedUpTo)) ? Math.floor(Number(remote.unlockedUpTo)) : 1;
  const unlockedUpTo = Math.max(1, localUnlocked, remoteUnlocked);

  const stars = {};
  const applyStars = (source) => {
    if (!source || typeof source !== 'object' || Array.isArray(source)) {
      return;
    }
    for (const [stageKey, val] of Object.entries(source)) {
      const stageNum = Number(stageKey);
      const earned = Number(val);
      if (Number.isFinite(stageNum) && stageNum >= 1 && Number.isFinite(earned) && earned >= 1) {
        const key = String(Math.floor(stageNum));
        const clamped = Math.max(1, Math.min(3, Math.floor(earned)));
        stars[key] = Math.max(stars[key] || 0, clamped);
      }
    }
  };

  applyStars(remote.stars);
  applyStars(local.stars);

  return {
    unlockedUpTo,
    stars,
  };
}

function mergeFamilyProgress(localProgress, remoteProgress) {
  const local = localProgress && typeof localProgress === 'object' ? localProgress : {};
  const remote = remoteProgress && typeof remoteProgress === 'object' ? remoteProgress : {};

  return {
    stickerBook: mergeStickerBooks(local.stickerBook, remote.stickerBook),
    goodShepherd: mergeGoodShepherdProgress(local.goodShepherd, remote.goodShepherd),
    boatOfPeace: mergeStageStarsProgress(local.boatOfPeace, remote.boatOfPeace),
    followTheStar: mergeStageStarsProgress(local.followTheStar, remote.followTheStar),
    hiddenObjects: mergePlayLearnScenes(local.hiddenObjects, remote.hiddenObjects),
    coloringStudio: mergeColoringMeta(local.coloringStudio, remote.coloringStudio),
    familyQuiz: mergeQuizDecks(local.familyQuiz, remote.familyQuiz),
    stickerBoard: local.stickerBoard || remote.stickerBoard || { backgroundId: 'meadow', items: [] },
    updatedAt: new Date().toISOString(),
  };
}

function mergePlayLearnScenes(localRaw, remoteRaw) {
  const localScenes = localRaw?.scenes && typeof localRaw.scenes === 'object' ? localRaw.scenes : {};
  const remoteScenes = remoteRaw?.scenes && typeof remoteRaw.scenes === 'object' ? remoteRaw.scenes : {};
  const merged = {};
  const keys = new Set([...Object.keys(localScenes), ...Object.keys(remoteScenes)]);
  for (const key of keys) {
    const a = Array.isArray(localScenes[key]?.found) ? localScenes[key].found : [];
    const b = Array.isArray(remoteScenes[key]?.found) ? remoteScenes[key].found : [];
    merged[key] = { found: Array.from(new Set([...a, ...b])) };
  }
  return { scenes: merged };
}

function mergeColoringMeta(localRaw, remoteRaw) {
  const a = Array.isArray(localRaw?.completedIds) ? localRaw.completedIds : [];
  const b = Array.isArray(remoteRaw?.completedIds) ? remoteRaw.completedIds : [];
  return { completedIds: Array.from(new Set([...a, ...b])) };
}

function mergeQuizDecks(localRaw, remoteRaw) {
  const localDecks = localRaw?.decks && typeof localRaw.decks === 'object' ? localRaw.decks : {};
  const remoteDecks = remoteRaw?.decks && typeof remoteRaw.decks === 'object' ? remoteRaw.decks : {};
  const merged = {};
  const keys = new Set([...Object.keys(localDecks), ...Object.keys(remoteDecks)]);
  for (const key of keys) {
    const a = Array.isArray(localDecks[key]?.solved) ? localDecks[key].solved : [];
    const b = Array.isArray(remoteDecks[key]?.solved) ? remoteDecks[key].solved : [];
    merged[key] = { solved: Array.from(new Set([...a, ...b])) };
  }
  return { decks: merged };
}

/**
 * Creates a configured offline-first API client instance.
 *
 * @param {{
 *   baseUrl?: string,
 *   timeoutMs?: number,
 *   storage?: Storage,
 *   fetchImpl?: typeof fetch
 * }} [options]
 */
export function createApiClient(options = {}) {
  const storage = getStorage(options.storage);
  const timeoutMs = Number.isFinite(Number(options.timeoutMs)) ? Math.max(1000, Number(options.timeoutMs)) : 10000;
  const fetchFn = options.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);

  let explicitBaseUrl =
    typeof options.baseUrl === 'string' ? normalizeBaseUrl(options.baseUrl) : null;
  let memoryToken = null;
  let secureHydrated = !isNativeApp();

  async function initSecureToken() {
    if (!isNativeApp()) {
      secureHydrated = true;
      return getToken();
    }

    const legacyToken = readRaw(storage, STORAGE_KEYS.AUTH_TOKEN);
    const secureToken = await secureStorageGet(STORAGE_KEYS.AUTH_TOKEN);

    if (secureToken && secureToken.trim() !== '') {
      memoryToken = secureToken.trim();
      if (legacyToken) {
        writeRaw(storage, STORAGE_KEYS.AUTH_TOKEN, null);
      }
    } else if (legacyToken && legacyToken.trim() !== '') {
      // Migrate any legacy plaintext token into Android Keystore and delete plaintext copy.
      memoryToken = legacyToken.trim();
      await secureStorageSet(STORAGE_KEYS.AUTH_TOKEN, memoryToken);
      writeRaw(storage, STORAGE_KEYS.AUTH_TOKEN, null);
    } else {
      memoryToken = null;
    }

    secureHydrated = true;
    return memoryToken;
  }

  function getBaseUrl() {
    if (explicitBaseUrl !== null) {
      return explicitBaseUrl;
    }
    return detectDefaultBaseUrl(storage);
  }

  function setBaseUrl(url) {
    if (url === null || url === undefined || String(url).trim() === '') {
      explicitBaseUrl = null;
      writeRaw(storage, STORAGE_KEYS.API_BASE, null);
      return getBaseUrl();
    }
    const normalized = normalizeBaseUrl(String(url));
    explicitBaseUrl = normalized;
    writeRaw(storage, STORAGE_KEYS.API_BASE, normalized || null);
    return getBaseUrl();
  }

  function getToken() {
    if (isNativeApp()) {
      return memoryToken && memoryToken.trim() !== '' ? memoryToken.trim() : null;
    }
    const token = readRaw(storage, STORAGE_KEYS.AUTH_TOKEN);
    return token && token.trim() !== '' ? token.trim() : null;
  }

  function setToken(token) {
    const clean = token ? String(token).trim() : null;
    memoryToken = clean;

    if (isNativeApp()) {
      // Never persist bearer tokens in plaintext localStorage on native Android.
      writeRaw(storage, STORAGE_KEYS.AUTH_TOKEN, null);
      if (clean) {
        void secureStorageSet(STORAGE_KEYS.AUTH_TOKEN, clean);
      } else {
        void secureStorageRemove(STORAGE_KEYS.AUTH_TOKEN);
      }
      return;
    }

    writeRaw(storage, STORAGE_KEYS.AUTH_TOKEN, clean);
  }

  function getCachedUser() {
    return readJson(storage, STORAGE_KEYS.AUTH_USER, null);
  }

  function setCachedUser(user) {
    writeJson(storage, STORAGE_KEYS.AUTH_USER, user || null);
  }

  function getCacheKey(key) {
    return `${STORAGE_KEYS.CACHE_PREFIX}${key}`;
  }

  function readCache(key) {
    return readJson(storage, getCacheKey(key), null);
  }

  function writeCache(key, value) {
    if (value !== null && value !== undefined) {
      writeJson(storage, getCacheKey(key), value);
    }
  }

  function cacheEntitlementsSnapshot(entitlementsData) {
    if (!entitlementsData || typeof entitlementsData !== 'object') {
      return;
    }
    writeJson(storage, STORAGE_KEYS.ENTITLEMENTS, {
      ...entitlementsData,
      syncedAt: new Date().toISOString(),
    });
  }

  function buildEndpointUrl(path) {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const base = getBaseUrl();
    return base ? `${base}${cleanPath}` : cleanPath;
  }

  async function requestJson(path, { method = 'GET', body, requireAuth = false } = {}) {
    const token = getToken();
    if (requireAuth && !token) {
      return {
        ok: false,
        status: 401,
        offline: false,
        error: 'unauthenticated',
        message: 'Sign in as a parent to access this feature.',
        data: null,
      };
    }

    if (!fetchFn || !isOnline()) {
      return {
        ok: false,
        status: 0,
        offline: true,
        error: 'offline',
        message: 'You are currently offline.',
        data: null,
      };
    }

    const url = buildEndpointUrl(path);
    const headers = {
      Accept: 'application/json',
      'Accept-Language': resolveRequestLocale(),
    };

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const response = await fetchFn(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        credentials: getBaseUrl() ? 'omit' : 'same-origin',
        signal: controller ? controller.signal : undefined,
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        if (response.status === 401 && token && path !== '/api/v1/app/auth/login') {
          // Token expired or revoked server-side.
          setToken(null);
          setCachedUser(null);
        }

        return {
          ok: false,
          status: response.status,
          offline: false,
          error: payload?.error || 'request_failed',
          message: payload?.message || `Request failed (${response.status}).`,
          errors: payload?.errors || null,
          data: payload,
        };
      }

      return {
        ok: true,
        status: response.status,
        offline: false,
        data: payload,
      };
    } catch (error) {
      return {
        ok: false,
        status: 0,
        offline: !isOnline(),
        error: error?.name === 'AbortError' ? 'timeout' : 'network_error',
        message: error?.message || 'Unable to reach server.',
        data: null,
      };
    } finally {
      if (timer) {
        clearTimeout(timer);
      }
    }
  }

  async function fetchCachedCatalog(path, cacheKey) {
    try {
      const res = await requestJson(path, { method: 'GET' });
      if (res.ok && res.data !== null && res.data !== undefined) {
        writeCache(cacheKey, res.data);
        return res.data;
      }
    } catch {
      // Never throw unhandled errors on offline startup.
    }
    return readCache(cacheKey);
  }

  async function login(email, password, { deviceName } = {}) {
    const cleanEmail = String(email || '').trim();
    const cleanPassword = String(password || '');

    if (!cleanEmail || !cleanPassword) {
      return {
        ok: false,
        status: 422,
        error: 'validation_error',
        message: 'Please enter both your email address and password.',
      };
    }

    const platform = getPlatform();
    const resolvedDeviceName =
      String(deviceName || '').trim() || `lotw-${platform}-app`;

    const res = await requestJson('/api/v1/app/auth/login', {
      method: 'POST',
      body: {
        email: cleanEmail,
        password: cleanPassword,
        device_name: resolvedDeviceName,
      },
    });

    if (!res.ok || !res.data?.token) {
      return {
        ok: false,
        status: res.status,
        offline: res.offline,
        error: res.error || 'login_failed',
        message: res.message || 'Unable to sign in. Please check your credentials.',
        errors: res.errors || null,
      };
    }

    setToken(res.data.token);
    setCachedUser(res.data.user || null);
    if (res.data.entitlements) {
      cacheEntitlementsSnapshot(res.data.entitlements);
    }

    return {
      ok: true,
      token: res.data.token,
      user: res.data.user || null,
      entitlements: res.data.entitlements || null,
      data: res.data,
    };
  }

  async function logout() {
    if (!secureHydrated) {
      await initSecureToken();
    }

    const token = getToken();
    if (token && isOnline()) {
      try {
        await requestJson('/api/v1/app/auth/logout', {
          method: 'POST',
          requireAuth: true,
        });
      } catch {
        // Always clear local session even if server is unreachable.
      }
    }

    await nativeGoogleSignOut();
    setToken(null);
    setCachedUser(null);
    writeRaw(storage, STORAGE_KEYS.ENTITLEMENTS, null);

    return { ok: true };
  }

  async function requestGoogleNonce(purpose = 'google_auth') {
    const res = await requestJson('/api/v1/app/auth/google/nonce', {
      method: 'POST',
      body: { purpose },
    });

    if (!res.ok || !res.data?.nonce) {
      return {
        ok: false,
        status: res.status,
        code: res.data?.code || res.error || 'nonce_failed',
        message: res.message || 'Google sign-in is temporarily unavailable.',
      };
    }

    return {
      ok: true,
      nonce: res.data.nonce,
      expiresAt: res.data.expires_at,
    };
  }

  async function loginWithGoogle({
    idToken,
    nonce,
    parentConfirmation = false,
    pendingConfirmationToken = null,
    deviceName,
  } = {}) {
    const platform = getPlatform();
    const resolvedDeviceName =
      String(deviceName || '').trim() || `lotw-${platform}-google`;

    const body = pendingConfirmationToken
      ? {
          pending_confirmation_token: pendingConfirmationToken,
          parent_confirmation: Boolean(parentConfirmation),
          device_name: resolvedDeviceName,
        }
      : {
          id_token: idToken,
          nonce,
          parent_confirmation: Boolean(parentConfirmation),
          device_name: resolvedDeviceName,
        };

    const res = await requestJson('/api/v1/app/auth/google', {
      method: 'POST',
      body,
    });

    if (res.status === 428 && res.data?.code === 'PARENT_CONFIRMATION_REQUIRED') {
      return {
        ok: false,
        status: 428,
        code: 'PARENT_CONFIRMATION_REQUIRED',
        pendingConfirmationToken: res.data.pending_confirmation_token,
        emailHint: res.data.email_hint || '',
        message: res.data.message || 'Please confirm that you are 18 or older to create a parent account.',
      };
    }

    if (!res.ok || !res.data?.token) {
      return {
        ok: false,
        status: res.status,
        code: res.data?.code || res.error || 'google_login_failed',
        message: res.message || 'Unable to sign in with Google right now.',
      };
    }

    setToken(res.data.token);
    setCachedUser(res.data.user || null);
    if (res.data.entitlements) {
      cacheEntitlementsSnapshot(res.data.entitlements);
    }

    return {
      ok: true,
      token: res.data.token,
      user: res.data.user || null,
      entitlements: res.data.entitlements || null,
      isNewUser: Boolean(res.data.is_new_user),
    };
  }

  async function linkGoogle({ idToken, nonce } = {}) {
    const res = await requestJson('/api/v1/app/auth/google/link', {
      method: 'POST',
      requireAuth: true,
      body: { id_token: idToken, nonce },
    });

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        code: res.data?.code || res.error || 'google_link_failed',
        message: res.message || 'Unable to link Google account.',
      };
    }

    if (res.data?.user) {
      setCachedUser(res.data.user);
    }

    return {
      ok: true,
      user: res.data?.user || getCachedUser(),
      message: res.data?.message || 'Google account linked.',
    };
  }

  async function unlinkGoogle() {
    const res = await requestJson('/api/v1/app/auth/google/unlink', {
      method: 'POST',
      requireAuth: true,
    });

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        code: res.data?.code || res.error || 'google_unlink_failed',
        message: res.message || 'Unable to unlink Google account.',
      };
    }

    if (res.data?.user) {
      setCachedUser(res.data.user);
    }

    return {
      ok: true,
      user: res.data?.user || getCachedUser(),
      message: res.data?.message || 'Google sign-in unlinked.',
    };
  }

  async function deleteAccount({ password = '', confirmText = '' } = {}) {
    const body = password ? { password } : { confirm_text: confirmText };
    const res = await requestJson('/api/v1/app/auth/account/delete', {
      method: 'POST',
      requireAuth: true,
      body,
    });

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: res.message || 'Could not delete your account.',
        errors: res.errors || null,
      };
    }

    await nativeGoogleSignOut();
    setToken(null);
    setCachedUser(null);
    writeRaw(storage, STORAGE_KEYS.ENTITLEMENTS, null);

    return {
      ok: true,
      message: res.data?.message || 'Your account has been permanently deleted.',
    };
  }

  async function fetchBootstrap() {
    const data = await fetchCachedCatalog('/api/v1/app/bootstrap', 'bootstrap');
    if (data && typeof data === 'object') {
      if (data.user) {
        setCachedUser(data.user);
      }
      if (data.entitlements) {
        cacheEntitlementsSnapshot(data.entitlements);
      }
      if (data.catalog && typeof data.catalog === 'object') {
        if (data.catalog.episodes) {
          writeCache('episodes', data.catalog.episodes);
        }
        if (data.catalog.stories) {
          writeCache('stories', data.catalog.stories);
        }
        if (data.catalog.audioTracks) {
          writeCache('audio_tracks', data.catalog.audioTracks);
        }
        if (data.catalog.printables) {
          writeCache('printables', data.catalog.printables);
        }
      }
    }
    return data;
  }

  async function fetchEpisodes() {
    return fetchCachedCatalog('/api/v1/app/episodes', 'episodes');
  }

  async function fetchStories() {
    return fetchCachedCatalog('/api/v1/app/stories', 'stories');
  }

  async function fetchAudioTracks() {
    return fetchCachedCatalog('/api/v1/app/audio', 'audio_tracks');
  }

  async function fetchPrintables() {
    return fetchCachedCatalog('/api/v1/app/printables', 'printables');
  }

  async function fetchEntitlements() {
    const data = await fetchCachedCatalog('/api/v1/app/entitlements', 'entitlements');
    if (data && typeof data === 'object') {
      cacheEntitlementsSnapshot(data);
    }
    return data;
  }

  function readLocalProgress() {
    const coloringRaw = readJson(storage, STORAGE_KEYS.COLORING_PROGRESS, null);
    return {
      stickerBook: normalizeStickerBook(readJson(storage, STORAGE_KEYS.STICKER_BOOK, null)),
      goodShepherd: mergeGoodShepherdProgress(readJson(storage, STORAGE_KEYS.GOOD_SHEPHERD_PROGRESS, null), null),
      boatOfPeace: mergeStageStarsProgress(readJson(storage, STORAGE_KEYS.BOAT_PEACE_PROGRESS, null), null),
      followTheStar: mergeStageStarsProgress(readJson(storage, STORAGE_KEYS.FOLLOW_STAR_PROGRESS, null), null),
      hiddenObjects: mergePlayLearnScenes(readJson(storage, STORAGE_KEYS.HIDDEN_OBJECTS_PROGRESS, null), null),
      coloringStudio: mergeColoringMeta(coloringRaw, null),
      familyQuiz: mergeQuizDecks(readJson(storage, STORAGE_KEYS.FAMILY_QUIZ_PROGRESS, null), null),
      stickerBoard: readJson(storage, STORAGE_KEYS.STICKER_BOARD, { backgroundId: 'meadow', items: [] }),
      updatedAt: new Date().toISOString(),
    };
  }

  function writeLocalProgress(progress) {
    if (!progress || typeof progress !== 'object') {
      return;
    }
    if (progress.stickerBook) {
      writeJson(storage, STORAGE_KEYS.STICKER_BOOK, progress.stickerBook);
    }
    if (progress.goodShepherd) {
      writeJson(storage, STORAGE_KEYS.GOOD_SHEPHERD_PROGRESS, progress.goodShepherd);
    }
    if (progress.boatOfPeace) {
      writeJson(storage, STORAGE_KEYS.BOAT_PEACE_PROGRESS, progress.boatOfPeace);
    }
    if (progress.followTheStar) {
      writeJson(storage, STORAGE_KEYS.FOLLOW_STAR_PROGRESS, progress.followTheStar);
    }
    if (progress.hiddenObjects) {
      writeJson(storage, STORAGE_KEYS.HIDDEN_OBJECTS_PROGRESS, progress.hiddenObjects);
    }
    if (progress.coloringStudio) {
      // Preserve local canvas thumbnail previews while merging completed IDs from cloud.
      const existingColoring = readJson(storage, STORAGE_KEYS.COLORING_PROGRESS, { completedIds: [], previews: {} });
      writeJson(storage, STORAGE_KEYS.COLORING_PROGRESS, {
        ...existingColoring,
        completedIds: Array.from(
          new Set([
            ...(Array.isArray(existingColoring?.completedIds) ? existingColoring.completedIds : []),
            ...(Array.isArray(progress.coloringStudio.completedIds) ? progress.coloringStudio.completedIds : []),
          ]),
        ),
      });
    }
    if (progress.familyQuiz) {
      writeJson(storage, STORAGE_KEYS.FAMILY_QUIZ_PROGRESS, progress.familyQuiz);
    }
    if (progress.stickerBoard) {
      writeJson(storage, STORAGE_KEYS.STICKER_BOARD, progress.stickerBoard);
    }
  }

  async function pullProgress() {
    if (!getToken()) {
      return {
        ok: false,
        reason: 'unauthenticated',
        progress: null,
      };
    }

    const res = await requestJson('/api/v1/app/progress', {
      method: 'GET',
      requireAuth: true,
    });

    if (!res.ok) {
      return {
        ok: false,
        reason: res.offline ? 'offline' : res.error || 'pull_failed',
        status: res.status,
        progress: readCache('progress'),
      };
    }

    const progress = res.data?.progress ?? res.data ?? null;
    if (progress) {
      writeCache('progress', progress);
    }

    return {
      ok: true,
      progress,
    };
  }

  async function pushProgress(payload) {
    if (!getToken()) {
      return {
        ok: false,
        reason: 'unauthenticated',
        progress: null,
      };
    }

    const res = await requestJson('/api/v1/app/progress', {
      method: 'POST',
      body: payload,
      requireAuth: true,
    });

    if (!res.ok) {
      return {
        ok: false,
        reason: res.offline ? 'offline' : res.error || 'push_failed',
        status: res.status,
        progress: null,
      };
    }

    const progress = res.data?.progress ?? res.data ?? payload;
    if (progress) {
      writeCache('progress', progress);
    }

    return {
      ok: true,
      progress,
    };
  }

  async function syncProgress() {
    const local = readLocalProgress();

    if (!getToken()) {
      return {
        ok: false,
        synced: false,
        reason: 'unauthenticated',
        progress: local,
      };
    }

    if (!isOnline()) {
      return {
        ok: false,
        synced: false,
        reason: 'offline',
        progress: local,
      };
    }

    const pulled = await pullProgress();
    if (!pulled.ok && pulled.reason === 'unauthenticated') {
      return {
        ok: false,
        synced: false,
        reason: 'unauthenticated',
        progress: local,
      };
    }

    const merged = mergeFamilyProgress(local, pulled.ok ? pulled.progress : null);
    writeLocalProgress(merged);

    const pushed = await pushProgress(merged);
    if (!pushed.ok) {
      return {
        ok: false,
        synced: false,
        reason: pushed.reason || 'push_failed',
        progress: merged,
      };
    }

    const finalProgress = mergeFamilyProgress(merged, pushed.progress);
    writeLocalProgress(finalProgress);
    writeCache('progress', finalProgress);

    return {
      ok: true,
      synced: true,
      progress: finalProgress,
      syncedAt: finalProgress.updatedAt,
    };
  }

  return {
    initSecureToken,
    setBaseUrl,
    getBaseUrl,
    getToken,
    getCachedUser,
    login,
    logout,
    requestGoogleNonce,
    loginWithGoogle,
    linkGoogle,
    unlinkGoogle,
    deleteAccount,
    fetchBootstrap,
    fetchEpisodes,
    fetchStories,
    fetchAudioTracks,
    fetchPrintables,
    fetchEntitlements,
    pullProgress,
    pushProgress,
    syncProgress,
  };
}

export const apiClient = createApiClient();

export default apiClient;
