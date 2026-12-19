import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import { formPanelClass } from '@/lib/formControls';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Download, Heart, Sparkles } from 'lucide-react';

const THEMES = [
  { code: 'L01', label: 'Courage' },
  { code: 'L02', label: 'Peace' },
  { code: 'L03', label: 'Gratitude' },
  { code: 'L04', label: 'Perseverance' },
  { code: 'L05', label: 'Identity' },
];

export default function Bonus({
  pdfReady,
  downloadUrl,
  newsletterConsent,
  newsletterMarketingText,
}) {
  const { flash } = usePage().props;
  const status = flash?.status;

  const newsletter = useForm({
    email: '',
    consent: false,
    marketing_consent: false,
  });

  const submitNewsletter = (event) => {
    event.preventDefault();
    newsletter.post(route('heart-peace-k4r.newsletter'));
  };

  return (
    <SiteLayout>
      <Head title="Free Prayer & Coloring Journal" />

      <div className="mx-auto w-full max-w-lg px-4 pb-12 pt-6 sm:px-6 sm:pt-10">
        <div className="mb-6 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-goldLight/50 px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wide text-ink">
            <Sparkles className="h-4 w-4" aria-hidden />
            Series 1: Heart &amp; Peace
          </p>
          <h1 className="mt-4 font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
            Your free 30-day prayer &amp; coloring journal
          </h1>
          <p className="mt-3 text-sm font-semibold leading-relaxed text-ink/85 sm:text-base">
            A calm, printable journal for families who picked up our Heart &amp; Peace books. US Letter (8.5&quot; &times; 11&quot;),
            black and white, ready to print at home.
          </p>
        </div>

        <StorybookCard className="p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-meadowLight/60">
              <Heart className="h-5 w-5 text-ink" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-ink">What&apos;s inside</h2>
              <p className="mt-2 text-sm font-semibold text-ink/85">
                Simple prayers and gentle coloring pages that follow the five Heart &amp; Peace themes—one for each book in the
                series:
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {THEMES.map((theme) => (
                  <li
                    key={theme.code}
                    className="rounded-full border-2 border-ink bg-linen px-3 py-1 font-display text-xs font-bold text-ink"
                  >
                    {theme.code}: {theme.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {pdfReady ? (
            <div className="mt-8">
              <a
                href={downloadUrl}
                className="flex w-full items-center justify-center gap-2 rounded-full border-[2.5px] border-ink bg-gold px-6 py-4 font-display text-lg font-bold text-ink shadow-[0_4px_0_#2B1D14] transition active:translate-y-1 active:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky focus-visible:ring-offset-2"
              >
                <Download className="h-6 w-6" aria-hidden />
                Download PDF
              </a>
              <p className="mt-3 text-center text-xs font-semibold text-ink/70">
                File: heart-peace-30-day-journal.pdf
              </p>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border-2 border-dashed border-ochre bg-linen/80 px-4 py-6 text-center">
              <p className="font-display text-base font-bold text-ink">Your journal is being prepared</p>
              <p className="mt-2 text-sm font-semibold text-ink/80">
                We are putting the final touches on this printable. Please check back soon—the download will appear here when
                it is ready.
              </p>
            </div>
          )}
        </StorybookCard>

        <StorybookCard variant="form" className="mt-6 p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-ink">Optional: hear about upcoming books</h2>
          <p className="mt-2 text-sm font-semibold text-ink/85">
            Parents and teachers only. We will not ask for a child&apos;s name or age. No automatic emails—you will only hear
            from us when Jonas approves a send.
          </p>

          {status === 'newsletter-saved' ? (
            <p className="mt-4 rounded-xl border-2 border-meadow bg-meadowLight/40 px-3 py-2 text-sm font-semibold text-ink">
              Thank you. Your email was saved. We will reach out when new Heart &amp; Peace resources are ready.
            </p>
          ) : null}

          <form className="mt-6 space-y-4" onSubmit={submitNewsletter}>
            <StorybookField
              id="heart-peace-email"
              label="Your email (adults only)"
              type="email"
              value={newsletter.data.email}
              onChange={(event) => newsletter.setData('email', event.target.value)}
              error={newsletter.errors.email}
              autoComplete="email"
            />
            <label className={formPanelClass}>
              <input
                type="checkbox"
                className="mt-1"
                checked={newsletter.data.consent}
                onChange={(event) => newsletter.setData('consent', event.target.checked)}
              />
              <span>{newsletterConsent}</span>
            </label>
            <InputError message={newsletter.errors.consent} className="mt-1" />
            <label className={`${formPanelClass} border-dashed bg-cream/80 text-ink/90`}>
              <input
                type="checkbox"
                className="mt-1"
                checked={newsletter.data.marketing_consent}
                onChange={(event) => newsletter.setData('marketing_consent', event.target.checked)}
              />
              <span>{newsletterMarketingText}</span>
            </label>
            <StorybookButton
              type="submit"
              disabled={newsletter.processing}
              className="w-full bg-sky px-6 py-3 text-cream"
            >
              Save my email
            </StorybookButton>
          </form>
        </StorybookCard>

        <p className="mt-8 text-center text-xs font-semibold text-ink/70">
          <Link href={route('privacy')} className="underline underline-offset-2">
            Privacy policy
          </Link>
          {' · '}
          Stories are for children ages 3–8 with a caring adult nearby.
        </p>
      </div>
    </SiteLayout>
  );
}