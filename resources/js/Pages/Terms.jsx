import StorybookBadge from '@/Components/StorybookBadge';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head } from '@inertiajs/react';

const prose =
  'space-y-5 text-barksoft font-semibold leading-relaxed [&_h1]:font-story [&_h1]:text-3xl sm:[&_h1]:text-4xl [&_h1]:font-bold [&_h1]:text-bark [&_h2]:font-story [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-bark [&_h2]:pt-2 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2 [&_strong]:text-bark';

export default function Terms() {
  return (
    <SiteLayout>
      <Head title="Terms of Use" />

      <div className="mx-auto max-w-4xl space-y-6">
        <StorybookCard as="article" className={`bg-white p-7 sm:p-10 ${prose}`}>
          <StorybookBadge tone="amber">Family &amp; Classroom Terms</StorybookBadge>
          <h1>Terms of Use</h1>
          <p className="text-base text-bark sm:text-lg">
            By using this website you agree to these terms. If you do not agree, please do not use the site.
          </p>

          <h2>Who may use the site</h2>
          <p>
            Public pages may be viewed by anyone, but account features, checkout, and contact forms are intended for adults (parents, guardians, teachers, and other caregivers). Children may watch our videos with an adult, but should not submit personal information here.
          </p>

          <h2>Content</h2>
          <p>
            Scripture on this site uses the New International Reader&apos;s Version (NIrV) where quoted. NIrV quotations include the required copyright notice. Video, audio, printable, and written content are owned by Jonas Zanini and licensors. You may not copy, redistribute, or commercially exploit materials except as allowed by us in writing.
          </p>

          <h2>Acceptable use</h2>
          <p>
            Do not attempt to disrupt the site, scrape it excessively, probe for vulnerabilities, or use the contact form for spam. We may block abusive IPs and remove messages that violate these terms.
          </p>

          <h2>Subscriptions</h2>
          <p>
            Paid member access is described clearly at checkout. Billing runs securely through Stripe in Canadian dollars (CAD$) and US dollars (USD).
          </p>

          <h2>Disclaimer</h2>
          <p>
            Materials are provided for devotional and educational purposes. We make reasonable efforts to keep the site available, but we do not guarantee uninterrupted access.
          </p>

          <h2>Contact</h2>
          <p>Questions about these terms may be sent through the contact page (adults only).</p>

          <p className="border-t border-sanddark pt-4 text-xs font-bold text-barksoft">
            Effective date: December 2, 2026
          </p>
        </StorybookCard>
      </div>
    </SiteLayout>
  );
}
