import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Gift,
  Globe,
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
import { GAMES_CATALOG, getLocalizedGame } from '../data/offlineCatalog.js';
import { readGameProgressSummary } from '../lib/stickerBook.js';
import { useAppI18n } from '../lib/i18n.jsx';
import ParentalGate from '../components/ParentalGate.jsx';

export default function ParentsView({
  stickerBook,
  onProgressSynced,
  onCatalogRefresh,
}) {
  const { locale, supportedLocales, t, switchLocale } = useAppI18n();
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
            {t('app.parents.locked_badge')}
          </span>
          <h1 className="mt-2 font-story text-3xl font-bold text-bark">
            {t('app.parents.locked_title')}
          </h1>
          <p className="mt-1 text-sm font-semibold text-barksoft">
            {t('app.parents.locked_subtitle')}
          </p>
        </div>

        <ParentalGate
          inline
          isOpen
          destinationTitle={t('app.parents.gate_title')}
          description={t('app.parents.gate_description')}
          actionLabel={t('app.parents.gate_action')}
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
        text: res.message || t('app.parents.auth_error_fallback'),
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
      text: t('app.parents.auth_signed_in_msg', {
        name: res.user?.name || res.user?.email || t('app.parents.auth_fallback_name'),
      }),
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
      text: t('app.parents.auth_signed_out_msg'),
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
      text: t('app.parents.auth_google_signed_in_msg', {
        name: authRes.user?.name || authRes.user?.email || t('app.parents.auth_fallback_name'),
      }),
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
    setAuthMessage({ type: 'success', text: t('app.parents.auth_google_created_msg') });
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
    let localizedText = res.message || (res.ok ? t('app.parents.plan_default_ok') : t('app.parents.plan_default_err'));
    if (res.mode === 'launch_free') {
      localizedText = t('app.parents.plan_launch_free_msg', { months: launchMonths });
    } else if (res.mode === 'web_checkout') {
      localizedText = t('app.parents.plan_web_redirect_msg');
    } else if (res.reason === 'parental_gate_required') {
      localizedText = t('app.parents.plan_parental_gate_msg');
    } else if (res.reason === 'invalid_plan') {
      localizedText = t('app.parents.plan_invalid_msg');
    }
    setPlanMessage({
      type: res.ok ? 'success' : 'error',
      text: localizedText,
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
    let localizedText = res.message || t('app.parents.restore_default_info');
    if (res.mode === 'web_api') {
      localizedText = res.ok
        ? t('app.parents.restore_refreshed_msg')
        : t('app.parents.restore_offline_msg');
    } else if (res.reason === 'parental_gate_required') {
      localizedText = t('app.parents.plan_parental_gate_msg');
    }
    setPlanMessage({
      type: res.ok ? 'success' : 'info',
      text: localizedText,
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
        text: t('app.parents.sync_ok_msg'),
      });
      if (typeof onProgressSynced === 'function') {
        onProgressSynced();
      }
      return;
    }

    if (res.reason === 'unauthenticated') {
      setSyncMessage({
        type: 'info',
        text: t('app.parents.sync_unauth_msg'),
      });
      return;
    }

    setSyncMessage({
      type: 'info',
      text:
        res.reason === 'offline'
          ? t('app.parents.sync_offline_msg')
          : t('app.parents.sync_error_msg'),
    });
  };

  const handleSaveApiBase = (event) => {
    event.preventDefault();
    const saved = apiClient.setBaseUrl(apiBaseInput);
    setApiBaseInput(saved);
    setApiBaseSavedMsg(
      saved
        ? t('app.parents.api_saved_msg', { url: saved })
        : t('app.parents.api_reset_msg'),
    );
    if (typeof onCatalogRefresh === 'function') {
      onCatalogRefresh();
    }
  };

  const tierLabel = t(`app.parents.tiers.${userTier}`) || t('app.parents.tiers.free');

  return (
    <div className="space-y-6" data-testid="parents-dashboard">
      {/* Unlocked Header */}
      <section className="storybook-card rounded-3xl bg-dusk p-6 text-parchment sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
              {t('app.parents.unlocked_badge', {
                platform: getPlatform().toUpperCase(),
                mode: isNativeApp() ? t('app.parents.mode_native') : t('app.parents.mode_web'),
              })}
            </span>
            <h1 className="font-story text-3xl font-bold text-parchment">
              {t('app.parents.unlocked_title')}
            </h1>
            <p className="text-xs font-semibold text-dusklight sm:text-sm">
              {t('app.parents.unlocked_subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setGateUnlocked(false)}
            className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-parchment px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-amberglow"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {t('app.parents.lock_btn')}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Language / Idioma Selector Card */}
        <section className="storybook-card space-y-3 rounded-3xl bg-white p-6 lg:col-span-2" data-testid="app-language-card">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-dusk" aria-hidden="true" />
                <h2 className="font-story text-xl font-bold text-bark">
                  {t('common.language.card_title')}
                </h2>
              </div>
              <p className="text-xs font-semibold text-barksoft">
                {t('common.language.card_subtitle')}
              </p>
            </div>
          </div>
          <div
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
            role="group"
            aria-label={t('common.language.choose')}
          >
            {supportedLocales.map((item) => {
              const active = item.code === locale;
              return (
                <button
                  key={item.code}
                  type="button"
                  data-testid={`app-lang-${item.code}`}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => switchLocale(item.code)}
                  className={`flex min-h-[48px] items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
                    active
                      ? 'border border-[#C98A2E] bg-amberlamp text-bark shadow-[0_3px_0_#B87B22]'
                      : 'border border-[#D8CBB4] bg-[#FFFDF9] text-bark shadow-[0_2px_0_rgba(43,29,20,0.08)] hover:bg-parchment'
                  }`}
                >
                  <span>{item.native}</span>
                  {active ? <CheckCircle2 className="h-4 w-4 shrink-0 text-bark" aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>
        </section>

        {/* 1. Plan & Entitlements Card */}
        <section className="storybook-card space-y-4 rounded-3xl bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="storybook-badge bg-amberglow px-2.5 py-0.5 text-xs text-bark">
                {t('app.parents.plan_badge')}
              </span>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">
                {tierLabel}
              </h2>
            </div>
            <Gift className="h-7 w-7 shrink-0 text-amberdeep" aria-hidden="true" />
          </div>

          {launchFreeActive ? (
            <div
              data-testid="parents-launch-free-card"
              className="rounded-2xl border border-[#E3D7C3] bg-olivelight p-4"
            >
              <div className="flex items-center gap-2 text-sm font-extrabold text-bark">
                <Sparkles className="h-4 w-4 text-olive" aria-hidden="true" />
                {t('app.parents.launch_free_title', { months: launchMonths })}
              </div>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-barksoft">
                {t('app.parents.launch_free_body')}
              </p>
            </div>
          ) : null}

          <div className="space-y-2.5">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D7C3] bg-parchment p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-bark">
                    {t(`app.parents.plans.${plan.id}.label`)}
                  </p>
                  <p className="text-xs font-semibold text-barksoft">
                    {t(`app.parents.plans.${plan.id}.description`)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={planBusy}
                  onClick={() => handlePurchasePlan(plan.id)}
                  className="storybook-btn shrink-0 rounded-xl bg-amberlamp px-3.5 py-2 text-xs font-extrabold text-bark hover:bg-amberdeep disabled:opacity-50"
                >
                  {launchFreeActive ? t('app.parents.included_free') : t('app.parents.choose_plan')}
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
              {t('app.parents.restore_btn')}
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
                {t('app.parents.auth_badge')}
              </span>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">
                {isAuthenticated ? t('app.parents.auth_signed_in') : t('app.parents.auth_sign_in')}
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
              <div className="rounded-2xl border border-[#E3D7C3] bg-olivelight/80 p-4">
                <p className="text-sm font-extrabold text-bark">
                  {user?.name || t('app.parents.auth_default_parent')}
                </p>
                {user?.email ? (
                  <p className="text-xs font-bold text-barksoft">{user.email}</p>
                ) : null}
                <p className="mt-1 text-[11px] font-extrabold text-barksoft">
                  {t('app.parents.auth_method_label')}{' '}
                  {user?.authProvider === 'local_and_google'
                    ? t('app.parents.auth_method_both')
                    : user?.authProvider === 'google'
                      ? t('app.parents.auth_method_google')
                      : t('app.parents.auth_method_email')}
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
                  {t('app.parents.sign_out_btn')}
                </button>
                {isNativeApp() && googleAuthConfig.enabled && googleAuthConfig.webClientId ? (
                  user?.hasGoogleLinked ? (
                    <button
                      type="button"
                      disabled={authLoading || user?.hasPassword === false}
                      onClick={handleUnlinkGoogle}
                      className="storybook-btn rounded-2xl bg-parchment px-4 py-2.5 text-xs font-extrabold text-bark disabled:opacity-50"
                    >
                      {t('app.parents.unlink_google_btn')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => handleNativeGoogleAuth('link')}
                      className="storybook-btn rounded-2xl bg-dusklight px-4 py-2.5 text-xs font-extrabold text-bark"
                    >
                      {t('app.parents.link_google_btn')}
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
                  {t('app.parents.delete_account_btn')}
                </button>
              </div>

              {deleteOpen ? (
                <form
                  onSubmit={handleDeleteAccount}
                  className="space-y-3 rounded-2xl border-2 border-coral/60 bg-parchment p-4"
                >
                  <p className="text-xs font-extrabold text-bark">
                    {user?.hasPassword !== false
                      ? t('app.parents.delete_password_prompt')
                      : t('app.parents.delete_confirm_prompt')}
                  </p>
                  <input
                    type={user?.hasPassword !== false ? 'password' : 'text'}
                    required
                    value={deleteInput}
                    onChange={(e) => setDeleteInput(e.target.value)}
                    placeholder={
                      user?.hasPassword !== false
                        ? t('app.parents.delete_password_placeholder')
                        : 'DELETE'
                    }
                    className="w-full rounded-xl border border-[#E3D7C3] bg-white px-3 py-2 text-xs font-bold text-bark"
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
                      {deleteBusy ? t('app.parents.delete_deleting') : t('app.parents.delete_confirm_btn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteOpen(false)}
                      className="storybook-btn rounded-xl bg-limestone px-4 py-2 text-xs font-extrabold text-bark"
                    >
                      {t('app.parents.cancel_btn')}
                    </button>
                  </div>
                </form>
              ) : null}
            </div>
          ) : (
            <div className="space-y-3.5">
              <form onSubmit={handleLogin} className="space-y-3.5">
                <p className="text-xs font-semibold text-barksoft">
                  {t('app.parents.sign_in_intro')}
                </p>
                <div>
                  <label htmlFor="parentEmail" className="block text-xs font-extrabold uppercase tracking-wider text-barksoft">
                    {t('app.parents.email_label')}
                  </label>
                  <input
                    id="parentEmail"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('app.parents.email_placeholder')}
                    className="mt-1 w-full rounded-xl border border-[#E3D7C3] bg-parchment/50 px-3.5 py-2.5 text-sm font-bold text-bark focus:bg-white focus:outline-none focus:ring-2 focus:ring-amberlamp"
                  />
                </div>
                <div>
                  <label htmlFor="parentPassword" className="block text-xs font-extrabold uppercase tracking-wider text-barksoft">
                    {t('app.parents.password_label')}
                  </label>
                  <input
                    id="parentPassword"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('app.parents.password_placeholder')}
                    className="mt-1 w-full rounded-xl border border-[#E3D7C3] bg-parchment/50 px-3.5 py-2.5 text-sm font-bold text-bark focus:bg-white focus:outline-none focus:ring-2 focus:ring-amberlamp"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-dusk px-5 py-3 text-sm font-extrabold text-parchment hover:bg-duskdeep disabled:opacity-50"
                >
                  {authLoading ? t('app.parents.signing_in') : t('app.parents.sign_in_btn')}
                </button>
              </form>

              {isNativeApp() && googleAuthConfig.enabled && googleAuthConfig.webClientId ? (
                <div className="space-y-3 border-t border-[#E3D7C3] pt-3">
                  {googlePending ? (
                    <form
                      onSubmit={handleCompleteGoogleSignup}
                      className="space-y-2.5 rounded-2xl border border-[#E3D7C3] bg-parchment p-3.5"
                    >
                      <p className="text-xs font-extrabold text-bark">
                        {googlePending.emailHint
                          ? t('app.parents.google_confirm_title_email', { email: googlePending.emailHint })
                          : t('app.parents.google_confirm_title')}
                      </p>
                      <label className="flex cursor-pointer items-start gap-2 text-xs font-semibold text-barksoft">
                        <input
                          type="checkbox"
                          checked={googleAdultConfirmed}
                          onChange={(e) => setGoogleAdultConfirmed(e.target.checked)}
                          className="mt-0.5 h-4 w-4 accent-olive"
                        />
                        <span>{t('app.parents.google_confirm_check')}</span>
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={authLoading || !googleAdultConfirmed}
                          className="storybook-btn rounded-xl bg-amberlamp px-4 py-2 text-xs font-extrabold text-bark disabled:opacity-50"
                        >
                          {t('app.parents.google_complete_btn')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setGooglePending(null)}
                          className="text-xs font-extrabold text-barksoft underline"
                        >
                          {t('app.parents.cancel_btn')}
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
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#E3D7C3] bg-white text-xs font-black text-dusk">
                        G
                      </span>
                      {t('app.parents.google_continue_btn')}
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
                {t('app.parents.sync_badge')}
              </span>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">
                {t('app.parents.sync_title')}
              </h2>
            </div>
            <Cloud className="h-7 w-7 shrink-0 text-olive" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs font-extrabold">
            <div className="rounded-xl border border-[#E3D7C3] bg-parchment p-3">
              <p className="text-barksoft">{t('app.parents.stickers_collected')}</p>
              <p className="mt-0.5 font-story text-xl font-bold text-bark">
                {stickerBook.unlocked.length} / 12
              </p>
            </div>
            {GAMES_CATALOG.map((rawGame) => {
              const game = getLocalizedGame(rawGame, t);
              const summary = readGameProgressSummary(game);
              return (
                <div key={game.slug} className="rounded-xl border border-[#E3D7C3] bg-parchment p-3">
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
            {syncBusy ? t('app.parents.sync_busy') : t('app.parents.sync_btn')}
          </button>

          {syncMessage ? (
            <p className="flex items-center gap-2 rounded-xl border border-[#E3D7C3] bg-amberglow/80 px-3.5 py-2.5 text-xs font-extrabold text-bark">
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
                {t('app.parents.api_title')}
              </h2>
            </div>
            <p className="text-xs font-semibold text-barksoft">
              {t('app.parents.api_desc_before')}
              <code className="rounded bg-limestone px-1.5 py-0.5 text-[11px]">{DEFAULT_NATIVE_API_BASE}</code>
              {t('app.parents.api_desc_after')}
            </p>

            <form onSubmit={handleSaveApiBase} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={apiBaseInput}
                onChange={(e) => setApiBaseInput(e.target.value)}
                placeholder={DEFAULT_NATIVE_API_BASE}
                className="w-full rounded-xl border border-[#E3D7C3] bg-parchment/50 px-3.5 py-2 text-xs font-bold text-bark focus:bg-white focus:outline-none focus:ring-2 focus:ring-amberlamp"
              />
              <button
                type="submit"
                className="storybook-btn shrink-0 rounded-xl bg-limestone px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberlamp"
              >
                {t('app.parents.save_url_btn')}
              </button>
            </form>
            {apiBaseSavedMsg ? (
              <p className="text-xs font-bold text-olive">{apiBaseSavedMsg}</p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-[#E3D7C3] bg-olivelight/70 p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-bark">
              <ShieldCheck className="h-5 w-5 text-olive" aria-hidden="true" />
              {t('app.parents.pledge_title')}
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs font-semibold leading-relaxed text-barksoft">
              <li>{t('app.parents.pledge_item_1')}</li>
              <li>{t('app.parents.pledge_item_2')}</li>
              <li>{t('app.parents.pledge_item_3')}</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
