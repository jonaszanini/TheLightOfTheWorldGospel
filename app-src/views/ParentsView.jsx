import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Gift,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { apiClient, DEFAULT_NATIVE_API_BASE } from '@shared/api-client.js';
import { entitlements, ENTITLEMENT_CONFIG } from '@shared/entitlements.js';
import {
  getPlatform,
  isNativeApp,
  nativeGoogleSignIn,
} from '@shared/platform-bridge.js';
import { GAMES_CATALOG } from '../data/offlineCatalog.js';
import { readGameProgressSummary } from '../lib/stickerBook.js';
import ParentalGate from '../components/ParentalGate.jsx';

const TIER_LABELS = {
  free: 'Free Family Account',
  subscriber: 'Family Subscriber',
  lifetime_pass: 'Lifetime Family Pass',
};

export default function ParentsView({
  stickerBook,
  onProgressSynced,
  onCatalogRefresh,
}) {
  const [gateUnlocked, setGateUnlocked] = useState(false);

  // Auth state
  const [user, setUser] = useState(() => apiClient.getCachedUser());
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(apiClient.getToken()));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState(null);

  // Entitlements & plans state
  const [userTier, setUserTier] = useState(() => entitlements.getUserTier());
  const [planMessage, setPlanMessage] = useState(null);
  const [planBusy, setPlanBusy] = useState(false);

  // Cloud sync state
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);

  // Advanced backend API URL state
  const [apiBaseInput, setApiBaseInput] = useState(() => apiClient.getBaseUrl());
  const [apiBaseSavedMsg, setApiBaseSavedMsg] = useState('');

  // Google Sign-In & deletion state
  const [googleAuthConfig, setGoogleAuthConfig] = useState({ enabled: false, webClientId: null });
  const [googlePending, setGooglePending] = useState(null);
  const [googleAdultConfirmed, setGoogleAdultConfirmed] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const token = await apiClient.initSecureToken();
      if (!active) {
        return;
      }
      setIsAuthenticated(Boolean(token));
      setUser(apiClient.getCachedUser());
      const bootstrap = await apiClient.fetchBootstrap();
      if (!active || !bootstrap) {
        return;
      }
      if (bootstrap.googleAuth) {
        setGoogleAuthConfig({
          enabled: Boolean(bootstrap.googleAuth.enabled),
          webClientId: bootstrap.googleAuth.webClientId || null,
        });
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const launchFreeActive = entitlements.isLaunchFreeActive();
  const launchMonths = ENTITLEMENT_CONFIG.LAUNCH_FREE_MONTHS || 4;
  const plans = Object.values(ENTITLEMENT_CONFIG.PLANS || {});

  if (!gateUnlocked) {
    return (
      <div className="space-y-6">
        <div className="mx-auto max-w-lg text-center">
          <span className="storybook-badge bg-dusklight px-3 py-1 text-xs text-bark">
            Parents &amp; Guardians Area
          </span>
          <h1 className="mt-2 font-story text-3xl font-bold text-bark">
            Family Account &amp; Settings
          </h1>
          <p className="mt-1 text-sm font-semibold text-barksoft">
            Protected by our math word-problem Parental Gate for COPPA &amp; PIPEDA child safety.
          </p>
        </div>

        <ParentalGate
          inline
          isOpen
          destinationTitle="Unlock Parent Dashboard, Account & Plans"
          description="Sign in to sync your family’s stickers and game progress, review your 4-month free launch access, or configure optional API settings."
          actionLabel="Unlock Parents Area →"
          onSuccess={() => setGateUnlocked(true)}
        />
      </div>
    );
  }

  const handleLogin = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setAuthMessage(null);

    const res = await apiClient.login(email, password);
    setAuthLoading(false);

    if (!res.ok) {
      setAuthMessage({
        type: 'error',
        text: res.message || 'Could not sign in. Please verify your email and password.',
      });
      return;
    }

    setUser(res.user);
    setIsAuthenticated(true);
    setPassword('');
    const refreshed = await entitlements.refreshFromApi(apiClient);
    setUserTier(refreshed.tier);
    setAuthMessage({
      type: 'success',
      text: `Signed in as ${res.user?.name || res.user?.email || 'Parent'}.`,
    });

    if (typeof onCatalogRefresh === 'function') {
      onCatalogRefresh();
    }
  };

  const handleLogout = async () => {
    setAuthLoading(true);
    await apiClient.logout();
    setAuthLoading(false);
    setUser(null);
    setIsAuthenticated(false);
    setUserTier('free');
    setAuthMessage({
      type: 'info',
      text: 'You have been signed out. Local stickers and game progress remain safely on this device.',
    });
  };

  const handleNativeGoogleAuth = async (mode = 'auth') => {
    if (!googleAuthConfig.enabled || !googleAuthConfig.webClientId) {
      return;
    }

    setAuthLoading(true);
    setAuthMessage(null);

    const purpose = mode === 'link' ? 'google_link' : 'google_auth';
    const nonceRes = await apiClient.requestGoogleNonce(purpose);
    if (!nonceRes.ok) {
      setAuthLoading(false);
      setAuthMessage({ type: 'error', text: nonceRes.message });
      return;
    }

    const nativeRes = await nativeGoogleSignIn({
      webClientId: googleAuthConfig.webClientId,
      nonce: nonceRes.nonce,
    });
    if (!nativeRes.ok) {
      setAuthLoading(false);
      if (nativeRes.code !== 'CANCELLED') {
        setAuthMessage({ type: 'error', text: nativeRes.message });
      }
      return;
    }

    if (mode === 'link') {
      const linkRes = await apiClient.linkGoogle({
        idToken: nativeRes.idToken,
        nonce: nonceRes.nonce,
      });
      setAuthLoading(false);
      setAuthMessage({ type: linkRes.ok ? 'success' : 'error', text: linkRes.message });
      if (linkRes.ok && linkRes.user) {
        setUser(linkRes.user);
      }
      return;
    }

    const authRes = await apiClient.loginWithGoogle({
      idToken: nativeRes.idToken,
      nonce: nonceRes.nonce,
      parentConfirmation: false,
    });
    setAuthLoading(false);

    if (authRes.status === 428 && authRes.code === 'PARENT_CONFIRMATION_REQUIRED') {
      setGooglePending({
        token: authRes.pendingConfirmationToken,
        emailHint: authRes.emailHint,
      });
      setGoogleAdultConfirmed(false);
      return;
    }

    if (!authRes.ok) {
      setAuthMessage({ type: 'error', text: authRes.message });
      return;
    }

    setUser(authRes.user);
    setIsAuthenticated(true);
    const refreshed = await entitlements.refreshFromApi(apiClient);
    setUserTier(refreshed.tier);
    setAuthMessage({
      type: 'success',
      text: `Signed in with Google as ${authRes.user?.name || authRes.user?.email || 'Parent'}.`,
    });
  };

  const handleCompleteGoogleSignup = async (event) => {
    event.preventDefault();
    if (!googlePending?.token || !googleAdultConfirmed) {
      return;
    }
    setAuthLoading(true);
    setAuthMessage(null);
    const authRes = await apiClient.loginWithGoogle({
      pendingConfirmationToken: googlePending.token,
      parentConfirmation: true,
    });
    setAuthLoading(false);

    if (!authRes.ok) {
      setAuthMessage({ type: 'error', text: authRes.message });
      if (authRes.status === 401) {
        setGooglePending(null);
      }
      return;
    }

    setGooglePending(null);
    setUser(authRes.user);
    setIsAuthenticated(true);
    const refreshed = await entitlements.refreshFromApi(apiClient);
    setUserTier(refreshed.tier);
    setAuthMessage({ type: 'success', text: 'Parent account created with Google!' });
  };

  const handleUnlinkGoogle = async () => {
    setAuthLoading(true);
    setAuthMessage(null);
    const res = await apiClient.unlinkGoogle();
    setAuthLoading(false);
    setAuthMessage({ type: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok && res.user) {
      setUser(res.user);
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleteBusy(true);
    setDeleteMessage(null);
    const hasPassword = user?.hasPassword !== false;
    const res = await apiClient.deleteAccount(
      hasPassword ? { password: deleteInput } : { confirmText: deleteInput },
    );
    setDeleteBusy(false);

    if (!res.ok) {
      setDeleteMessage({ type: 'error', text: res.message });
      return;
    }

    setDeleteOpen(false);
    setDeleteInput('');
    setUser(null);
    setIsAuthenticated(false);
    setUserTier('free');
    setAuthMessage({ type: 'info', text: res.message });
  };

  const handlePurchasePlan = async (planId) => {
    setPlanBusy(true);
    setPlanMessage(null);
    const res = await entitlements.purchasePlan(planId, {
      parentalGatePassed: true,
      redirect: false,
    });
    setPlanBusy(false);
    setPlanMessage({
      type: res.ok ? 'success' : 'error',
      text: res.message || (res.ok ? 'Plan request processed.' : 'Unable to start plan flow.'),
    });
  };

  const handleRestorePurchases = async () => {
    setPlanBusy(true);
    setPlanMessage(null);
    const res = await entitlements.restorePurchases({
      parentalGatePassed: true,
      apiClientInstance: apiClient,
    });
    setPlanBusy(false);
    if (res.tier) {
      setUserTier(res.tier);
    }
    setPlanMessage({
      type: res.ok ? 'success' : 'info',
      text: res.message || 'Checked purchase & membership records.',
    });
  };

  const handleSyncProgress = async () => {
    setSyncBusy(true);
    setSyncMessage(null);
    const res = await apiClient.syncProgress();
    setSyncBusy(false);

    if (res.ok && res.synced) {
      setSyncMessage({
        type: 'success',
        text: 'Cloud progress & stickers synced cleanly without losing local progress!',
      });
      if (typeof onProgressSynced === 'function') {
        onProgressSynced();
      }
      return;
    }

    if (res.reason === 'unauthenticated') {
      setSyncMessage({
        type: 'info',
        text: 'Sign in above to sync stickers and game progress across devices.',
      });
      return;
    }

    setSyncMessage({
      type: 'info',
      text:
        res.reason === 'offline'
          ? 'You are offline right now—your progress is saved safely on this device.'
          : 'Could not reach the server right now. Local progress remains safely saved.',
    });
  };

  const handleSaveApiBase = (event) => {
    event.preventDefault();
    const saved = apiClient.setBaseUrl(apiBaseInput);
    setApiBaseInput(saved);
    setApiBaseSavedMsg(
      saved
        ? `API base saved: ${saved}`
        : 'Reset to default automatic origin detection.',
    );
    if (typeof onCatalogRefresh === 'function') {
      onCatalogRefresh();
    }
  };

  return (
    <div className="space-y-6" data-testid="parents-dashboard">
      {/* Unlocked Header */}
      <section className="storybook-card rounded-3xl bg-dusk p-6 text-parchment sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
              Parent Verified • {getPlatform().toUpperCase()} {isNativeApp() ? '(Capacitor App)' : '(Web / PWA)'}
            </span>
            <h1 className="font-story text-3xl font-bold text-parchment">
              Family Dashboard &amp; Settings
            </h1>
            <p className="text-xs font-semibold text-dusklight sm:text-sm">
              Manage your family account, cloud sticker sync, launch plan status, and child-safety controls.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setGateUnlocked(false)}
            className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-parchment px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-amberglow"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            Lock Parents Area
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Plan & Entitlements Card */}
        <section className="storybook-card space-y-4 rounded-3xl bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="storybook-badge bg-amberglow px-2.5 py-0.5 text-xs text-bark">
                Plan &amp; Entitlements
              </span>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">
                {TIER_LABELS[userTier] || 'Free Family Account'}
              </h2>
            </div>
            <Gift className="h-7 w-7 shrink-0 text-amberdeep" aria-hidden="true" />
          </div>

          {launchFreeActive ? (
            <div
              data-testid="parents-launch-free-card"
              className="rounded-2xl border-2 border-bark bg-olivelight p-4"
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-bark">
                <Sparkles className="h-4 w-4 text-olive" aria-hidden="true" />
                {launchMonths}-Month Launch Free Mode Active!
              </div>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-barksoft">
                All 3 Bible games, bedtime audio, stories, and printable packs are unlocked free during our launch celebration (`LAUNCH_FREE_MODE: true`, `PAYWALL_ENABLED: false`). No payment is required today.
              </p>
            </div>
          ) : null}

          <div className="space-y-2.5">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-bark bg-parchment p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-bark">{plan.label}</p>
                  <p className="text-xs font-semibold text-barksoft">{plan.description}</p>
                </div>
                <button
                  type="button"
                  disabled={planBusy}
                  onClick={() => handlePurchasePlan(plan.id)}
                  className="storybook-btn shrink-0 rounded-xl bg-amberlamp px-3.5 py-2 text-xs font-extrabold text-bark hover:bg-amberdeep disabled:opacity-50"
                >
                  {launchFreeActive ? 'Included Free' : 'Choose Plan'}
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={planBusy}
              onClick={handleRestorePurchases}
              className="storybook-btn inline-flex items-center gap-2 rounded-xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-sanddark disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore Purchases / Refresh Tier
            </button>
          </div>

          {planMessage ? (
            <p
              className={`rounded-xl border-2 px-3.5 py-2.5 text-xs font-extrabold ${
                planMessage.type === 'error'
                  ? 'border-coral bg-coral/15 text-coral'
                  : 'border-bark bg-amberglow/80 text-bark'
              }`}
            >
              {planMessage.text}
            </p>
          ) : null}
        </section>

        {/* 2. Family Account Sign-In / Sign-Out */}
        <section className="storybook-card space-y-4 rounded-3xl bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="storybook-badge bg-dusklight px-2.5 py-0.5 text-xs text-bark">
                Parent Account
              </span>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">
                {isAuthenticated ? 'Signed In' : 'Family Sign In'}
              </h2>
            </div>
            {isAuthenticated ? (
              <UserCheck className="h-7 w-7 shrink-0 text-olive" aria-hidden="true" />
            ) : (
              <KeyRound className="h-7 w-7 shrink-0 text-dusk" aria-hidden="true" />
            )}
          </div>

          {isAuthenticated ? (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-bark bg-olivelight/80 p-4">
                <p className="text-sm font-extrabold text-bark">
                  {user?.name || 'Verified Parent Account'}
                </p>
                {user?.email ? (
                  <p className="text-xs font-bold text-barksoft">{user.email}</p>
                ) : null}
                <p className="mt-1 text-[11px] font-extrabold text-barksoft">
                  Sign-in method:{' '}
                  {user?.authProvider === 'local_and_google'
                    ? 'Email & Password + Google'
                    : user?.authProvider === 'google'
                      ? 'Google'
                      : 'Email & Password'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleLogout}
                  className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-limestone px-5 py-2.5 text-xs font-extrabold text-bark hover:bg-sanddark"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out
                </button>
                {isNativeApp() && googleAuthConfig.enabled && googleAuthConfig.webClientId ? (
                  user?.hasGoogleLinked ? (
                    <button
                      type="button"
                      disabled={authLoading || user?.hasPassword === false}
                      onClick={handleUnlinkGoogle}
                      className="storybook-btn rounded-2xl bg-parchment px-4 py-2.5 text-xs font-extrabold text-bark disabled:opacity-50"
                    >
                      Unlink Google
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => handleNativeGoogleAuth('link')}
                      className="storybook-btn rounded-2xl bg-dusklight px-4 py-2.5 text-xs font-extrabold text-bark"
                    >
                      Link Google
                    </button>
                  )
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setDeleteOpen((prev) => !prev);
                    setDeleteInput('');
                    setDeleteMessage(null);
                  }}
                  className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-coral/15 px-4 py-2.5 text-xs font-extrabold text-coral"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete Account
                </button>
              </div>

              {deleteOpen ? (
                <form
                  onSubmit={handleDeleteAccount}
                  className="space-y-3 rounded-2xl border-2 border-coral/60 bg-parchment p-4"
                >
                  <p className="text-xs font-extrabold text-bark">
                    {user?.hasPassword !== false
                      ? 'Enter your password to permanently delete this account:'
                      : 'Type DELETE to permanently delete this Google-linked account:'}
                  </p>
                  <input
                    type={user?.hasPassword !== false ? 'password' : 'text'}
                    required
                    value={deleteInput}
                    onChange={(e) => setDeleteInput(e.target.value)}
                    placeholder={user?.hasPassword !== false ? 'Password' : 'DELETE'}
                    className="w-full rounded-xl border-2 border-bark bg-white px-3 py-2 text-xs font-bold text-bark"
                  />
                  {deleteMessage ? (
                    <p className="text-xs font-bold text-coral">{deleteMessage.text}</p>
                  ) : null}
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={deleteBusy}
                      className="storybook-btn rounded-xl bg-coral px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50"
                    >
                      {deleteBusy ? 'Deleting…' : 'Confirm Delete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteOpen(false)}
                      className="storybook-btn rounded-xl bg-limestone px-4 py-2 text-xs font-extrabold text-bark"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : null}
            </div>
          ) : (
            <div className="space-y-3.5">
              <form onSubmit={handleLogin} className="space-y-3.5">
                <p className="text-xs font-semibold text-barksoft">
                  Optional: Sign in with your parent account to sync stickers and game progress across web and Android devices.
                </p>
                <div>
                  <label htmlFor="parentEmail" className="block text-xs font-extrabold uppercase tracking-wider text-barksoft">
                    Parent Email
                  </label>
                  <input
                    id="parentEmail"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="parent@family.com"
                    className="mt-1 w-full rounded-xl border-2 border-bark bg-parchment/50 px-3.5 py-2.5 text-sm font-bold text-bark focus:bg-white focus:outline-none focus:ring-2 focus:ring-amberlamp"
                  />
                </div>
                <div>
                  <label htmlFor="parentPassword" className="block text-xs font-extrabold uppercase tracking-wider text-barksoft">
                    Password
                  </label>
                  <input
                    id="parentPassword"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 w-full rounded-xl border-2 border-bark bg-parchment/50 px-3.5 py-2.5 text-sm font-bold text-bark focus:bg-white focus:outline-none focus:ring-2 focus:ring-amberlamp"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-dusk px-5 py-3 text-sm font-extrabold text-parchment hover:bg-duskdeep disabled:opacity-50"
                >
                  {authLoading ? 'Signing In…' : 'Sign In as Parent'}
                </button>
              </form>

              {isNativeApp() && googleAuthConfig.enabled && googleAuthConfig.webClientId ? (
                <div className="space-y-3 border-t-2 border-sanddark pt-3">
                  {googlePending ? (
                    <form
                      onSubmit={handleCompleteGoogleSignup}
                      className="space-y-2.5 rounded-2xl border-2 border-bark bg-parchment p-3.5"
                    >
                      <p className="text-xs font-extrabold text-bark">
                        Confirm 18+ to create parent account{googlePending.emailHint ? ` (${googlePending.emailHint})` : ''}:
                      </p>
                      <label className="flex cursor-pointer items-start gap-2 text-xs font-semibold text-barksoft">
                        <input
                          type="checkbox"
                          checked={googleAdultConfirmed}
                          onChange={(e) => setGoogleAdultConfirmed(e.target.checked)}
                          className="mt-0.5 h-4 w-4 accent-olive"
                        />
                        <span>I am 18 or older and creating this account for myself as a parent or guardian.</span>
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={authLoading || !googleAdultConfirmed}
                          className="storybook-btn rounded-xl bg-amberlamp px-4 py-2 text-xs font-extrabold text-bark disabled:opacity-50"
                        >
                          Complete Sign-Up
                        </button>
                        <button
                          type="button"
                          onClick={() => setGooglePending(null)}
                          className="text-xs font-extrabold text-barksoft underline"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => handleNativeGoogleAuth('auth')}
                      className="storybook-btn inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-limestone px-5 py-2.5 text-sm font-extrabold text-bark disabled:opacity-50"
                    >
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-bark/20 bg-white text-xs font-black text-dusk">
                        G
                      </span>
                      Continue with Google
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {authMessage ? (
            <p
              className={`rounded-xl border-2 px-3.5 py-2.5 text-xs font-extrabold ${
                authMessage.type === 'error'
                  ? 'border-coral bg-coral/15 text-coral'
                  : 'border-bark bg-olivelight text-bark'
              }`}
            >
              {authMessage.text}
            </p>
          ) : null}
        </section>

        {/* 3. Cloud Progress & Sticker Sync */}
        <section className="storybook-card space-y-4 rounded-3xl bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="storybook-badge bg-olivelight px-2.5 py-0.5 text-xs text-bark">
                Progress Backup
              </span>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">
                Cloud Progress Sync
              </h2>
            </div>
            <Cloud className="h-7 w-7 shrink-0 text-olive" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs font-extrabold">
            <div className="rounded-xl border-2 border-bark bg-parchment p-3">
              <p className="text-barksoft">Stickers Collected</p>
              <p className="mt-0.5 font-story text-xl font-bold text-bark">
                {stickerBook.unlocked.length} / 12
              </p>
            </div>
            {GAMES_CATALOG.map((game) => {
              const summary = readGameProgressSummary(game);
              return (
                <div key={game.slug} className="rounded-xl border-2 border-bark bg-parchment p-3">
                  <p className="truncate text-barksoft">{game.shortTitle}</p>
                  <p className="mt-0.5 font-story text-xl font-bold text-bark">
                    {summary.completed} / {summary.total}
                  </p>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={syncBusy}
            onClick={handleSyncProgress}
            className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-olive px-5 py-3 text-sm font-extrabold text-parchment hover:bg-[#5B6E4A] disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${syncBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
            {syncBusy ? 'Syncing Progress…' : 'Sync Progress Now'}
          </button>

          {syncMessage ? (
            <p className="flex items-center gap-2 rounded-xl border-2 border-bark bg-amberglow/80 px-3.5 py-2.5 text-xs font-extrabold text-bark">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
              <span>{syncMessage.text}</span>
            </p>
          ) : null}
        </section>

        {/* 4. Advanced Backend API URL & COPPA/PIPEDA Notice */}
        <section className="storybook-card space-y-5 rounded-3xl bg-white p-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Server className="h-5 w-5 text-dusk" aria-hidden="true" />
              <h2 className="font-story text-xl font-bold text-bark">
                Backend API Server (Optional)
              </h2>
            </div>
            <p className="text-xs font-semibold text-barksoft">
              On web this uses the current site automatically; on Android it defaults to{' '}
              <code className="rounded bg-limestone px-1.5 py-0.5 text-[11px]">{DEFAULT_NATIVE_API_BASE}</code>. You may override it for local testing.
            </p>

            <form onSubmit={handleSaveApiBase} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={apiBaseInput}
                onChange={(e) => setApiBaseInput(e.target.value)}
                placeholder={DEFAULT_NATIVE_API_BASE}
                className="w-full rounded-xl border-2 border-bark bg-parchment/50 px-3.5 py-2 text-xs font-bold text-bark focus:bg-white focus:outline-none focus:ring-2 focus:ring-amberlamp"
              />
              <button
                type="submit"
                className="storybook-btn shrink-0 rounded-xl bg-limestone px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberlamp"
              >
                Save URL
              </button>
            </form>
            {apiBaseSavedMsg ? (
              <p className="text-xs font-bold text-olive">{apiBaseSavedMsg}</p>
            ) : null}
          </div>

          <div className="rounded-2xl border-2 border-bark bg-olivelight/70 p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-bark">
              <ShieldCheck className="h-5 w-5 text-olive" aria-hidden="true" />
              COPPA &amp; PIPEDA Child-Safety Pledge
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs font-semibold leading-relaxed text-barksoft">
              <li>Zero advertisements, zero ad networks, and zero behavioral analytics trackers.</li>
              <li>Children never encounter external links or purchase screens without solving the grown-up math Parental Gate.</li>
              <li>All 3 Bible games, sticker album, coloring studio, hidden objects, and offline stories run smoothly without internet access.</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
