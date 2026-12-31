const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let gsiLoadPromise = null;

/**
 * Dynamically loads Google Identity Services strictly on adult auth/account pages.
 * Never call this on children's pages.
 */
export function loadGoogleIdentityScript(timeoutMs = 10000) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google Sign-In requires a browser environment.'));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google.accounts.id);
  }

  if (gsiLoadPromise) {
    return gsiLoadPromise;
  }

  gsiLoadPromise = new Promise((resolve, reject) => {
    let settled = false;

    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        gsiLoadPromise = null;
        reject(new Error('Timed out loading Google Sign-In.'));
      }
    }, timeoutMs);

    const finish = (err) => {
      if (settled) {
        return;
      }
      settled = true;
      window.clearTimeout(timer);
      if (err) {
        gsiLoadPromise = null;
        reject(err);
      } else if (window.google?.accounts?.id) {
        resolve(window.google.accounts.id);
      } else {
        gsiLoadPromise = null;
        reject(new Error('Google Sign-In did not initialize.'));
      }
    };

    const existing = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => finish(null), { once: true });
      existing.addEventListener('error', () => finish(new Error('Failed to load Google Sign-In.')), { once: true });
      if (window.google?.accounts?.id) {
        finish(null);
      }
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.referrerPolicy = 'strict-origin-when-cross-origin';
    script.onload = () => finish(null);
    script.onerror = () => finish(new Error('Failed to load Google Sign-In.'));
    (document.head || document.body).appendChild(script);
  });

  return gsiLoadPromise;
}
