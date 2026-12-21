import LampLogo from '@/Components/LampLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
  return (
    <div className="paper-texture form-page-bg flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="mb-6 inline-flex items-center gap-3">
        <LampLogo className="h-12 w-12" decorative />
        <div>
          <span className="block font-story text-lg font-bold leading-tight text-bark">
            The Light of the World
          </span>
          <span className="block text-xs font-extrabold uppercase tracking-wide text-olive">
            The Gospel Animated
          </span>
        </div>
      </Link>

      <div className="storybook-form-card w-full max-w-md px-6 py-8 sm:px-8">
        {children}
      </div>
    </div>
  );
}
