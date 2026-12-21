import InputError from '@/Components/InputError';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import SiteLayout from '@/Layouts/SiteLayout';
import { formPanelClass } from '@/lib/formControls';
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

      <div className="mx-auto w-full max-w-xl space-y-6 py-4">
        <div className="text-center">
          <StorybookBadge tone="amber" className="gap-1.5">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Series 1: Heart &amp; Peace
          </StorybookBadge>
          <h1 className="mt-4 font-story text-3xl font-bold leading-tight text-bark sm:text-4xl">
            Your free 30-day prayer &amp; coloring journal
          </h1>
          <p className="mt-3 text-sm font-semibold leading-relaxed text-barksoft sm:text-base">
            A calm, printable journal for families who picked up our Heart &amp; Peace books. US Letter (8.5&quot; &times; 11&quot;), black and white, ready to print at home.
          </p>
        </div>

        <StorybookCard className="bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-bark bg-olivelight">
              <Heart className="h-5 w-5 text-olive" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-story text-xl font-bold text-bark">What&apos;s inside</h2>
              <p className="mt-1.5 text-sm font-semibold text-barksoft">
                Simple prayers and gentle coloring pages that follow the five Heart &amp; Peace themes—one for each book in the series:
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {THEMES.map((theme) => (
                  <li
                    key={theme.code}
                    className="rounded-full border-2 border-bark bg-limestone px-3 py-1 text-xs font-extrabold text-bark"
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
                className="storybook-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-amberlamp px-6 py-4 text-base font-extrabold text-bark hover:bg-amberdeep"
              >
                <Download className="h-5 w-5" aria-hidden="true" />
                Download PDF
              </a>
              <p className="mt-3 text-center text-xs font-bold text-barksoft">
                File: heart-peace-30-day-journal.pdf
              </p>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border-2 border-dashed border-amberdeep bg-limestone px-4 py-6 text-center">
              <p className="font-story text-lg font-bold text-bark">Your journal is being prepared</p>
              <p className="mt-2 text-sm font-semibold text-barksoft">
                We are putting the final touches on this printable. Please check back soon—the download will appear here when it is ready.
              </p>
            </div>
          )}
        </StorybookCard>

        <StorybookCard variant="form" className="p-6 pt-8 sm:p-8 sm:pt-10">
          <h2 className="font-story text-xl font-bold text-bark">Optional: hear about upcoming books</h2>
          <p className="mt-2 text-sm font-semibold text-barksoft">
            Parents and teachers only. We will not ask for a child&apos;s name or age. No automatic emails—you will only hear from us when approved.
          </p>

          {status === 'newsletter-saved' ? (
            <p className="mt-4 rounded-2xl border-2 border-bark bg-olivelight px-4 py-3 text-sm font-extrabold text-bark">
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
            <label className={`${formPanelClass} cursor-pointer`}>
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-2 border-bark accent-olive"
                checked={newsletter.data.consent}
                onChange={(event) => newsletter.setData('consent', event.target.checked)}
              />
              <span className="text-xs font-semibold sm:text-sm">{newsletterConsent}</span>
            </label>
            <InputError message={newsletter.errors.consent} className="mt-1" />
            <label className={`${formPanelClass} cursor-pointer border-dashed bg-parchment`}>
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-2 border-bark accent-olive"
                checked={newsletter.data.marketing_consent}
                onChange={(event) => newsletter.setData('marketing_consent', event.target.checked)}
              />
              <span className="text-xs font-semibold text-barksoft sm:text-sm">{newsletterMarketingText}</span>
            </label>
            <StorybookButton type="submit" disabled={newsletter.processing} variant="dusk" className="w-full py-3">
              Save my email
            </StorybookButton>
          </form>
        </StorybookCard>

        <p className="text-center text-xs font-semibold text-barksoft">
          <Link href={route('privacy')} className="text-dusk underline underline-offset-2">
            Privacy policy
          </Link>
          {' · '}
          Stories are for children ages 3–8 with a caring adult nearby.
        </p>
      </div>
    </SiteLayout>
  );
}
