/**
 * Shared Entitlements & Launch-Free Manager for The Light of the World Gospel.
 *
 * Zero-dependency ES6 module working identically on Web (Laravel/Hostinger + PWA)
 * and inside a Capacitor Android/iOS WebView.
 *
 * Launch Policy:
 * - LAUNCH_FREE_MODE: true & PAYWALL_ENABLED: false grants free access to all content
 *   during the 4-month launch period while keeping Google Play Billing / Web Checkout
 *   hooks cleanly wired behind the Parental Gate.
 *
 * i18n Note: Returned `message` strings are English fallbacks only; UI layers should
 * localize plan labels/descriptions by `plan.id` and status messages by `reason`/`mode`
 * using `lang/{en,pt-BR,es}/app.json`.
 */

import { apiClient as defaultApiClient, STORAGE_KEYS } from './api-client.js';
import {
  isNativeApp,
  purchaseGooglePlayPlan,
  restoreGooglePlayPurchases,
} from './platform-bridge.js';

export const ENTITLEMENT_CONFIG = Object.freeze({
  LAUNCH_FREE_MODE: true,
  PAYWALL_ENABLED: false,
  LAUNCH_FREE_MONTHS: 4,
  WEB_CHECKOUT_URL: '/membership',
  PLANS: Object.freeze({
    monthly: Object.freeze({
      id: 'lotw_family_monthly',
      tier: 'subscriber',
      billingPeriod: 'monthly',
      label: 'Family Monthly',
      description: 'Unlimited family access to all Bible games, stories, bedtime audio, and printables.',
    }),
    annual: Object.freeze({
      id: 'lotw_family_annual',
      tier: 'subscriber',
      billingPeriod: 'annual',
      label: 'Family Annual',
      description: 'Full year of family access with seasonal bonus printable packs.',
    }),
    lifetime: Object.freeze({
      id: 'lotw_lifetime_pass',
      tier: 'lifetime_pass',
      billingPeriod: 'lifetime',
      label: 'Lifetime Family Pass',
      description: 'One-time family pass unlocking all current and future Bible adventures forever.',
    }),
  }),
});

export const CONTENT_GATES = Object.freeze({
  'game:good-shepherd': 'free',
  'game:boat-of-peace': 'subscriber',
  'game:follow-the-star': 'subscriber',
  'activity:hidden-objects': 'free',
  'activity:coloring-studio': 'free',
  'activity:family-quiz': 'free',
  'activity:sticker-album': 'free',
  'library:stories': 'free',
  'library:books': 'free',
  'library:bedtime-audio': 'subscriber',
  'library:printables': 'subscriber',
  'videos:episodes': 'free',
});

const TIER_RANK = Object.freeze({
  free: 0,
  subscriber: 1,
  lifetime_pass: 2,
});

function normalizeTier(tier, hasActiveMembership = false) {
  const clean = typeof tier === 'string' ? tier.trim().toLowerCase() : '';
  if (clean === 'lifetime_pass' || clean === 'lifetime') {
    return 'lifetime_pass';
  }
  if (clean === 'subscriber' || clean === 'member' || clean === 'premium') {
    return 'subscriber';
  }
  if (hasActiveMembership === true) {
    return 'subscriber';
  }
  return 'free';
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

function resolvePlan(config, planIdOrKey) {
  const input = String(planIdOrKey || '').trim();
  if (!input || !config?.PLANS) {
    return null;
  }

  if (config.PLANS[input]) {
    return config.PLANS[input];
  }

  for (const plan of Object.values(config.PLANS)) {
    if (plan && plan.id === input) {
      return plan;
    }
  }

  return null;
}

/**
 * Creates a configurable Entitlements Manager instance.
 *
 * @param {{
 *   config?: typeof ENTITLEMENT_CONFIG,
 *   gates?: Record<string, 'free' | 'subscriber' | 'lifetime_pass'>,
 *   storageKey?: string,
 *   storage?: Storage,
 *   apiClient?: typeof defaultApiClient,
 *   platformBridge?: {
 *     isNativeApp: () => boolean,
 *     purchaseGooglePlayPlan: (planId: string) => Promise<any>,
 *     restoreGooglePlayPurchases: () => Promise<any>,
 *   }
 * }} [options]
 */
export function createEntitlementsManager(options = {}) {
  const config = options.config
    ? {
        ...ENTITLEMENT_CONFIG,
        ...options.config,
        PLANS: options.config.PLANS || ENTITLEMENT_CONFIG.PLANS,
      }
    : ENTITLEMENT_CONFIG;

  const gates = options.gates
    ? { ...CONTENT_GATES, ...options.gates }
    : CONTENT_GATES;

  const storageKey = options.storageKey || STORAGE_KEYS.ENTITLEMENTS;
  const storage = getStorage(options.storage);
  const clientDefault = options.apiClient || defaultApiClient;
  const bridge = options.platformBridge || {
    isNativeApp,
    purchaseGooglePlayPlan,
    restoreGooglePlayPurchases,
  };

  function getConfig() {
    return config;
  }

  function readCachedState() {
    if (!storage) {
      return null;
    }
    try {
      const raw = storage.getItem(storageKey);
      if (!raw || raw.trim() === '') {
        return null;
      }
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  function writeCachedState(state) {
    if (!storage) {
      return;
    }
    try {
      if (state === null || state === undefined) {
        storage.removeItem(storageKey);
      } else {
        storage.setItem(storageKey, JSON.stringify(state));
      }
    } catch {
      // Ignore storage quota or private mode errors.
    }
  }

  /**
   * Returns the user's synced/cached tier (`'lifetime_pass' | 'subscriber' | 'free'`).
   *
   * @returns {'lifetime_pass' | 'subscriber' | 'free'}
   */
  function getUserTier() {
    const cached = readCachedState();
    if (!cached) {
      return 'free';
    }
    return normalizeTier(cached.tier, Boolean(cached.hasActiveMembership));
  }

  /**
   * Returns true when Launch Free Mode is active and paywall is disabled.
   *
   * @returns {boolean}
   */
  function isLaunchFreeActive() {
    return Boolean(config.LAUNCH_FREE_MODE && !config.PAYWALL_ENABLED);
  }

  /**
   * Returns full access details for a given feature key.
   *
   * @param {string} featureKey
   * @returns {{
   *   allowed: boolean,
   *   reason: 'free_tier' | 'entitled' | 'launch_free' | 'upgrade_required',
   *   requiredTier: 'free' | 'subscriber' | 'lifetime_pass',
   *   userTier: 'free' | 'subscriber' | 'lifetime_pass',
   *   launchFreeActive: boolean,
   *   paywallEnabled: boolean
   * }}
   */
  function getAccessInfo(featureKey) {
    const requiredTier = normalizeTier(gates[featureKey] || 'free');
    const userTier = getUserTier();
    const launchFreeActive = isLaunchFreeActive();
    const paywallEnabled = Boolean(config.PAYWALL_ENABLED);

    if (requiredTier === 'free') {
      return {
        allowed: true,
        reason: 'free_tier',
        requiredTier,
        userTier,
        launchFreeActive,
        paywallEnabled,
      };
    }

    if (TIER_RANK[userTier] >= TIER_RANK[requiredTier]) {
      return {
        allowed: true,
        reason: 'entitled',
        requiredTier,
        userTier,
        launchFreeActive,
        paywallEnabled,
      };
    }

    if (launchFreeActive) {
      return {
        allowed: true,
        reason: 'launch_free',
        requiredTier,
        userTier,
        launchFreeActive,
        paywallEnabled,
      };
    }

    return {
      allowed: false,
      reason: 'upgrade_required',
      requiredTier,
      userTier,
      launchFreeActive,
      paywallEnabled,
    };
  }

  /**
   * Returns true if the current user can access `featureKey`.
   *
   * @param {string} featureKey
   * @returns {boolean}
   */
  function canAccess(featureKey) {
    return getAccessInfo(featureKey).allowed;
  }

  /**
   * Refreshes entitlement state from `/api/v1/app/entitlements` when authenticated
   * and updates the cached state in `localStorage`.
   *
   * @param {typeof defaultApiClient} [apiClientInstance]
   * @returns {Promise<{ ok: boolean, tier: 'lifetime_pass' | 'subscriber' | 'free', state: any }>}
   */
  async function refreshFromApi(apiClientInstance) {
    const client = apiClientInstance || clientDefault;
    if (!client || typeof client.fetchEntitlements !== 'function') {
      return {
        ok: false,
        tier: getUserTier(),
        state: readCachedState(),
      };
    }

    try {
      const hasToken = typeof client.getToken === 'function' ? Boolean(client.getToken()) : true;
      if (!hasToken) {
        const freeState = {
          authenticated: false,
          tier: 'free',
          hasActiveMembership: false,
          launchFreeMode: Boolean(config.LAUNCH_FREE_MODE),
          paywallEnabled: Boolean(config.PAYWALL_ENABLED),
          syncedAt: new Date().toISOString(),
        };
        writeCachedState(freeState);
        return {
          ok: true,
          tier: 'free',
          state: freeState,
        };
      }

      const data = await client.fetchEntitlements();
      if (!data || typeof data !== 'object') {
        return {
          ok: false,
          tier: getUserTier(),
          state: readCachedState(),
        };
      }

      const normalizedTier = normalizeTier(data.tier, Boolean(data.hasActiveMembership));
      const nextState = {
        authenticated: Boolean(data.authenticated ?? true),
        tier: normalizedTier,
        hasActiveMembership: Boolean(data.hasActiveMembership || normalizedTier !== 'free'),
        launchFreeMode: data.launchFreeMode !== undefined ? Boolean(data.launchFreeMode) : Boolean(config.LAUNCH_FREE_MODE),
        paywallEnabled: data.paywallEnabled !== undefined ? Boolean(data.paywallEnabled) : Boolean(config.PAYWALL_ENABLED),
        syncedAt: new Date().toISOString(),
      };

      writeCachedState(nextState);

      return {
        ok: true,
        tier: normalizedTier,
        state: nextState,
      };
    } catch {
      return {
        ok: false,
        tier: getUserTier(),
        state: readCachedState(),
      };
    }
  }

  /**
   * Initiates a plan purchase. Strictly requires the math Parental Gate to be passed.
   *
   * @param {string} planId
   * @param {{ parentalGatePassed?: boolean, redirect?: boolean }} [options]
   * @returns {Promise<{ ok: boolean, mode?: string, reason?: string, planId?: string, checkoutUrl?: string, result?: any, message?: string }>}
   */
  async function purchasePlan(planId, { parentalGatePassed = false, redirect = true } = {}) {
    if (parentalGatePassed !== true) {
      return {
        ok: false,
        reason: 'parental_gate_required',
        message: 'A parent or guardian must pass the Parental Gate before managing plans.',
      };
    }

    const plan = resolvePlan(config, planId);
    const resolvedPlanId = plan ? plan.id : String(planId || '').trim();

    if (!resolvedPlanId) {
      return {
        ok: false,
        reason: 'invalid_plan',
        message: 'Please select a valid family plan.',
      };
    }

    if (!config.PAYWALL_ENABLED) {
      return {
        ok: true,
        mode: 'launch_free',
        planId: resolvedPlanId,
        message: `Everything is unlocked free during our ${config.LAUNCH_FREE_MONTHS}-month launch period — no purchase is needed!`,
      };
    }

    if (bridge.isNativeApp()) {
      const result = await bridge.purchaseGooglePlayPlan(resolvedPlanId);
      return {
        ok: Boolean(result?.ok),
        mode: 'google_play',
        planId: resolvedPlanId,
        result,
        message: result?.message,
      };
    }

    const apiBase = typeof clientDefault?.getBaseUrl === 'function' ? clientDefault.getBaseUrl() : '';
    const checkoutPath = config.WEB_CHECKOUT_URL || '/membership';
    const checkoutUrl = `${apiBase}${checkoutPath}?plan=${encodeURIComponent(resolvedPlanId)}`;

    if (redirect && typeof window !== 'undefined' && window.location && typeof window.location.assign === 'function') {
      try {
        window.location.assign(checkoutUrl);
      } catch {
        // Ignore navigation errors in headless/test environments.
      }
    }

    return {
      ok: true,
      mode: 'web_checkout',
      planId: resolvedPlanId,
      checkoutUrl,
      message: 'Redirecting to parent web checkout.',
    };
  }

  /**
   * Restores previous purchases. Strictly requires the math Parental Gate to be passed.
   *
   * @param {{ parentalGatePassed?: boolean, apiClientInstance?: typeof defaultApiClient }} [options]
   * @returns {Promise<{ ok: boolean, mode?: string, reason?: string, tier?: string, result?: any, state?: any, message?: string }>}
   */
  async function restorePurchases({ parentalGatePassed = false, apiClientInstance } = {}) {
    if (parentalGatePassed !== true) {
      return {
        ok: false,
        reason: 'parental_gate_required',
        message: 'A parent or guardian must pass the Parental Gate before restoring purchases.',
      };
    }

    if (bridge.isNativeApp()) {
      const result = await bridge.restoreGooglePlayPurchases();
      await refreshFromApi(apiClientInstance);
      return {
        ok: Boolean(result?.ok),
        mode: 'google_play',
        tier: getUserTier(),
        result,
        message: result?.message,
      };
    }

    const refreshed = await refreshFromApi(apiClientInstance);
    return {
      ok: Boolean(refreshed?.ok),
      mode: 'web_api',
      tier: refreshed?.tier || getUserTier(),
      state: refreshed?.state || readCachedState(),
      message: refreshed?.ok
        ? 'Account membership status refreshed.'
        : 'Could not reach the server; showing your saved account status.',
    };
  }

  return {
    getConfig,
    getUserTier,
    isLaunchFreeActive,
    canAccess,
    getAccessInfo,
    refreshFromApi,
    purchasePlan,
    restorePurchases,
  };
}

export const entitlements = createEntitlementsManager();

export default entitlements;
