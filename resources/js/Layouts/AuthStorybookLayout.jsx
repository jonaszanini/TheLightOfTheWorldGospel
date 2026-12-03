import LampLogo from '@/Components/LampLogo';
import { Link } from '@inertiajs/react';

export default function AuthStorybookLayout({ children, footer }) {
  return (
    <div className="form-page-bg min-h-screen px-4 py-10">
      <div className="mx-auto mb-6 flex max-w-md justify-center">
        <Link href={route('home')} className="inline-flex items-center gap-2">
          <LampLogo className="h-12 w-12" />
          <span className="font-display text-lg font-bold text-ink">Adult account</span>
        </Link>
      </div>
      {children}
      {footer ? <div className="mx-auto mt-6 max-w-md text-center text-sm font-semibold text-ink/70">{footer}</div> : null}
    </div>
  );
}