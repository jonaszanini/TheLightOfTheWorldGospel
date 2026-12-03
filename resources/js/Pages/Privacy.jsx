import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head } from '@inertiajs/react';

const prose =
  'space-y-6 text-ink/85 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-ink [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2';

export default function Privacy() {
  return (
    <SiteLayout>
      <Head title="" />

      <StorybookCard as="article" className={`bg-white p-8 sm:p-10 ${prose}`}>
        <h1>Privacy Policy</h1>
        <p className="text-lg text-ink/90">
          This policy describes how The Light of the World, The Gospel Animated (&quot;we&quot;, &quot;us&quot;) handles
          information on our official website. We serve families and teachers in the United States and Canada.
        </p>

        <h2>Children and parental rights</h2>
        <p>
          Our videos are for children ages 3 to 8 when a parent, guardian, or teacher is present. The website itself is
          for <strong>adults only</strong>. We do not knowingly collect personal information from children under 13,
          consistent with the U.S. Children&apos;s Online Privacy Protection Act (COPPA).
        </p>
        <p>
          We also follow Canadian privacy principles under the Personal Information Protection and Electronic Documents
          Act (PIPEDA) where they apply. We do not ask children to create accounts, subscribe to email, or submit forms.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Contact form (adults only):</strong> name, email address, optional subject, and message text when you
            choose to write to us. We store this so Jonas and the team can respond.
          </li>
          <li>
            <strong>Technical data:</strong> standard server logs and the IP address attached to a contact message for
            abuse prevention. We do not build behavioral profiles.
          </li>
        </ul>
        <p>
          We do <strong>not</strong> collect children&apos;s names, photos, voices, precise location, or advertising
          identifiers. We do not offer child profiles.
        </p>

        <h2>What we do not use</h2>
        <ul>
          <li>No advertising or ad networks.</li>
          <li>No third-party analytics pixels or social tracking widgets on kids&apos; pages.</li>
          <li>No third-party font or script hosts. Typography is self-hosted on our domain.</li>
        </ul>
        <p>
          When episode pages arrive in a later release, public video embeds will use <code>youtube-nocookie.com</code>{' '}
          only, and only on pages that include a video.
        </p>

        <h2>Email and accounts</h2>
        <p>
          Adult accounts (registration, login, and profile settings) are for parents, guardians, and teachers only. Before
          registration, checkout, or any email capture, you must pass a simple parental gate. We store your name, email,
          country (US or Canada), and password hash. We do not collect information about a child when you create an account.
        </p>
        <p>
          Paid membership uses <strong>Stripe</strong> as the payment processor (hosted checkout in test mode until we approve
          live billing). Stripe receives billing details you enter on their pages. We do not load Stripe scripts on
          children&apos;s content pages.
        </p>
        <p>
          Transactional email (verification, password reset, and similar) is built but not sent through a production mail
          service until Jonas approves one. Newsletter sends use double opt-in and never run automatically.
        </p>

        <h2>Retention and security</h2>
        <p>
          Contact messages are kept until handled, then archived according to our internal practices. We use HTTPS, access
          controls, and server hardening appropriate for our hosting provider. No personal data is written to application
          logs.
        </p>

        <h2>Your rights</h2>
        <p>
          Adults in the US and Canada may request access, correction, or deletion of contact information you submitted.
          Email us using the contact form and we will respond within a reasonable time.
        </p>

        <h2>Changes</h2>
        <p>We will post updates on this page with a revised effective date when our practices change.</p>

        <p className="text-sm text-ink/70">Effective date: December 2, 2026</p>
      </StorybookCard>
    </SiteLayout>
  );
}