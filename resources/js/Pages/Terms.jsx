import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head } from '@inertiajs/react';

const prose =
  'space-y-6 text-ink/85 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-ink [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2';

export default function Terms() {
  return (
    <SiteLayout>
      <Head title="" />

      <StorybookCard as="article" className={`bg-white p-8 sm:p-10 ${prose}`}>
        <h1>Terms of Use</h1>
        <p className="text-lg text-ink/90">
          By using this website you agree to these terms. If you do not agree, please do not use the site.
        </p>

        <h2>Who may use the site</h2>
        <p>
          Public pages may be viewed by anyone, but account features, checkout, and contact forms are intended for
          adults (parents, guardians, teachers, and other caregivers). Children may watch our videos with an adult, but
          should not submit personal information here.
        </p>

        <h2>Content</h2>
        <p>
          Scripture on this site will use the New International Reader&apos;s Version (NIrV) where quoted. NIrV
          quotations will include the required copyright notice once story pages launch. Video, audio, printable, and
          written content are owned by Jonas Zanini and licensors. You may not copy, redistribute, or commercially
          exploit materials except as allowed by us in writing.
        </p>

        <h2>Acceptable use</h2>
        <p>
          Do not attempt to disrupt the site, scrape it excessively, probe for vulnerabilities, or use the contact form
          for spam. We may block abusive IPs and remove messages that violate these terms.
        </p>

        <h2>Subscriptions</h2>
        <p>
          Paid member access will be described at checkout when it becomes available. Billing will run through Stripe in
          test mode until Jonas approves live pricing in Canadian dollars and US dollars.
        </p>

        <h2>Disclaimer</h2>
        <p>
          Materials are provided for devotional and educational purposes. We make reasonable efforts to keep the site
          available, but we do not guarantee uninterrupted access.
        </p>

        <h2>Contact</h2>
        <p>Questions about these terms may be sent through the contact page (adults only).</p>

        <p className="text-sm text-ink/70">Effective date: December 2, 2026</p>
      </StorybookCard>
    </SiteLayout>
  );
}