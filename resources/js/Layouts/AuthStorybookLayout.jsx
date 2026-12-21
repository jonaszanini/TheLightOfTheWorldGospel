import LampLogo from '@/Components/LampLogo';
import { Link } from '@inertiajs/react';

export default function AuthStorybookLayout({ children, footer, wide = false }) {
  return (
    <div className="paper-texture form-page-bg flex min-h-screen flex-col justify-between px-4 py-8 sm:py-12">
      <div>
        <div className={`mx-auto mb-6 flex justify-center ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
          <Link href={route('home')} className="inline-flex items-center gap-3 focus:outline-none">
            <LampLogo className="h-12 w-12" decorative />
            <div>
              <span className="block font-story text-lg font-bold leading-tight text-bark">
                The Light of the World
              </span>
              <span className="block text-xs font-extrabold uppercase tracking-wide text-olive">
                Adult Account Sanctuary
              </span>
            </div>
          </Link>
        </div>

        {children}

        {footer ? (
          <div className={`mx-auto mt-6 text-center text-sm font-semibold text-barksoft ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
            {footer}
          </div>
        ) : null}
      </div>

      <footer className="mx-auto mt-10 max-w-md text-center text-xs font-semibold text-barksoft">
        <Link href={route('home')} className="text-dusk underline underline-offset-4 hover:text-amberdeep">
          ← Back to Calm Bible Stories
        </Link>
        <p className="mt-2">COPPA &amp; PIPEDA Safe • Zero Child Data Collected</p>
      </footer>
    </div>
  );
}
