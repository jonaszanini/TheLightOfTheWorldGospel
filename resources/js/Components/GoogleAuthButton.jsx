import StorybookButton from '@/Components/StorybookButton';
import { useI18n } from '@/hooks/useI18n';
import { loadGoogleIdentityScript } from '@/lib/googleIdentity';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

function readCsrfToken() {
  if (typeof document === 'undefined') {
    return '';
  }
  return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
}

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-CSRF-TOKEN': readCsrfToken(),
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify(payload),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  return { ok: response.ok, status: response.status, data };
}

export default function GoogleAuthButton({
  mode = 'auth',
  label,
  parentConfirmation = false,
  onLinked,
  className = '',
}) {
  const { t } = useI18n();
  const { googleAuth } = usePage().props;
  const resolvedLabel = label ?? t('common.google_auth.continue_label');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pendingToken, setPendingToken] = useState(null);
  const [emailHint, setEmailHint] = useState('');
  const [adultChecked, setAdultChecked] = useState(false);

  if (!googleAuth?.enabled || !googleAuth?.webClientId) {
    return null;
  }

  const nonceUrl = mode === 'link' ? route('account.google.nonce') : route('auth.google.nonce');
  const submitUrl = mode === 'link' ? route('account.google.link') : route('auth.google');
  const purpose = mode === 'link' ? 'google_link' : 'google_auth';

  const handleCredential = async (idToken, nonce) => {
    setError('');
    setBusy(true);

    try {
      const payload =
        mode === 'link'
          ? { id_token: idToken, nonce }
          : { id_token: idToken, nonce, parent_confirmation: Boolean(parentConfirmation) };

      const res = await postJson(submitUrl, payload);

      if (res.status === 428 && res.data?.code === 'PARENT_CONFIRMATION_REQUIRED') {
        setPendingToken(res.data.pending_confirmation_token);
        setEmailHint(res.data.email_hint || '');
        setAdultChecked(false);
        return;
      }

      if (!res.ok) {
        setError(res.data?.message || t('common.google_auth.error_signin'));
        return;
      }

      if (mode === 'link') {
        if (typeof onLinked === 'function') {
          onLinked(res.data);
        } else {
          router.reload({ preserveScroll: true });
        }
        return;
      }

      window.location.assign(res.data?.redirect || route('account.show'));
    } catch {
      setError(t('common.google_auth.error_complete'));
    } finally {
      setBusy(false);
    }
  };

  const startGoogleFlow = async () => {
    setError('');
    setBusy(true);

    try {
      const nonceRes = await postJson(nonceUrl, { purpose });
      if (!nonceRes.ok || !nonceRes.data?.nonce) {
        setError(nonceRes.data?.message || t('common.google_auth.error_unavailable'));
        setBusy(false);
        return;
      }

      const nonce = nonceRes.data.nonce;
      const gsi = await loadGoogleIdentityScript();

      await new Promise((resolve) => {
        let finished = false;
        const done = () => {
          if (!finished) {
            finished = true;
            resolve();
          }
        };

        gsi.initialize({
          client_id: googleAuth.webClientId,
          nonce,
          ux_mode: 'popup',
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: async (response) => {
            if (!response?.credential) {
              setError(t('common.google_auth.error_cancelled'));
              setBusy(false);
              done();
              return;
            }
            await handleCredential(response.credential, nonce);
            done();
          },
        });

        gsi.prompt((notification) => {
          if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.() || notification?.isDismissedMoment?.()) {
            setBusy(false);
            done();
          }
        });
      });
    } catch {
      setError(t('common.google_auth.error_open'));
      setBusy(false);
    }
  };

  const completeParentConfirmation = async (event) => {
    event.preventDefault();
    if (!pendingToken || !adultChecked) {
      setError(t('common.google_auth.error_confirm_age'));
      return;
    }

    setBusy(true);
    setError('');

    try {
      const res = await postJson(route('auth.google'), {
        pending_confirmation_token: pendingToken,
        parent_confirmation: true,
      });

      if (!res.ok) {
        setError(res.data?.message || t('common.google_auth.error_expired'));
        if (res.status === 401) {
          setPendingToken(null);
        }
        return;
      }

      window.location.assign(res.data?.redirect || route('account.show'));
    } catch {
      setError(t('common.google_auth.error_finish'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {pendingToken ? (
        <form onSubmit={completeParentConfirmation} className="space-y-3 rounded-2xl border border-[#E3D7C3] bg-parchment p-4">
          <p className="text-xs font-extrabold text-bark">
            {emailHint
              ? t('common.google_auth.almost_done_email', { email: emailHint })
              : t('common.google_auth.almost_done')}
          </p>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs font-semibold text-barksoft">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border border-[#E3D7C3] accent-olive"
              checked={adultChecked}
              onChange={(event) => setAdultChecked(event.target.checked)}
            />
            <span>{t('common.google_auth.adult_confirm')}</span>
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <StorybookButton type="submit" disabled={busy || !adultChecked} variant="amber" className="px-4 py-2 text-xs">
              {busy ? t('common.google_auth.creating_account') : t('common.google_auth.complete_signup')}
            </StorybookButton>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setPendingToken(null);
                setAdultChecked(false);
                setError('');
              }}
              className="text-xs font-extrabold text-barksoft underline underline-offset-2 hover:text-bark"
            >
              {t('common.google_auth.cancel')}
            </button>
          </div>
        </form>
      ) : (
        <StorybookButton
          type="button"
          variant="limestone"
          disabled={busy}
          onClick={startGoogleFlow}
          className="w-full justify-center gap-2.5 py-3 text-sm"
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#E3D7C3] bg-white text-xs font-black text-dusk">
            G
          </span>
          {busy ? t('common.google_auth.connecting') : resolvedLabel}
        </StorybookButton>
      )}

      {error ? (
        <p className="rounded-xl border border-[#E3D7C3]/30 bg-sanddark/50 px-3 py-2 text-xs font-bold text-bark" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
