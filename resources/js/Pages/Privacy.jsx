import StorybookBadge from '@/Components/StorybookBadge';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';

export default function Privacy() {
  return (
    <SiteLayout>
      <Head title="Privacy Policy" />

      <div className="mx-auto max-w-4xl space-y-6">
        <StorybookCard as="article" className="space-y-6 bg-white p-6 text-barksoft sm:p-10">
          <header className="space-y-3 border-b-2 border-sanddark pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <StorybookBadge tone="olive">COPPA &amp; PIPEDA Compliant</StorybookBadge>
              <StorybookBadge tone="amber">Effective Date: December 31, 2026</StorybookBadge>
            </div>
            <h1 className="font-story text-3xl font-bold text-bark sm:text-4xl">Privacy Policy</h1>
            <p className="text-base font-semibold leading-relaxed text-bark sm:text-lg">
              Welcome to <strong>The Light of the World</strong>. This Privacy Policy explains how we handle information on our official website (
              <a
                href="https://thelightoftheworldgospel.com/"
                className="font-bold text-dusk underline decoration-amberlamp decoration-2 underline-offset-2 hover:text-amberdeep"
              >
                https://thelightoftheworldgospel.com/
              </a>
              ) and our Android mobile app (package ID:{' '}
              <code className="rounded bg-limestone px-1.5 py-0.5 text-sm font-bold text-bark">
                com.thelightoftheworldgospel.app
              </code>
              ).
            </p>
          </header>

          <section className="space-y-3 rounded-2xl border-2 border-bark/15 bg-limestone p-5">
            <h2 className="font-story text-xl font-bold text-bark">1. Overview</h2>
            <p className="font-semibold leading-relaxed">
              The Light of the World provides calm Bible stories, gentle educational games, audio stories, printable resources, and family-friendly videos for parents, guardians, homeschoolers, Sunday School leaders, and children. Our mission is to offer a safe, low-stimulation space rooted in Scripture without ads or intrusive tracking.
            </p>
            <div className="grid grid-cols-1 gap-3 pt-1 text-sm font-bold text-bark sm:grid-cols-2">
              <div className="rounded-xl border border-bark/15 bg-parchment px-3.5 py-2.5">
                <span className="block text-[11px] uppercase tracking-wider text-barksoft">App &amp; Website</span>
                The Light of the World
              </div>
              <div className="rounded-xl border border-bark/15 bg-parchment px-3.5 py-2.5">
                <span className="block text-[11px] uppercase tracking-wider text-barksoft">Contact Email</span>
                <a
                  href="mailto:Jonaszanini@gmail.com"
                  className="text-dusk underline decoration-amberlamp underline-offset-2 hover:text-amberdeep"
                >
                  Jonaszanini@gmail.com
                </a>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">2. Children&apos;s Privacy (COPPA &amp; PIPEDA Compliance)</h2>
            <p className="font-semibold leading-relaxed">
              Our website and mobile app are designed to be safe for families and children (ages 3 to 8 with parent, guardian, or teacher guidance). We follow the principles of Canada&apos;s <strong>Personal Information Protection and Electronic Documents Act (PIPEDA)</strong> and the U.S. <strong>Children&apos;s Online Privacy Protection Act (COPPA)</strong>.
            </p>
            <ul className="ml-5 list-disc space-y-2 font-semibold leading-relaxed">
              <li>
                We do <strong>not</strong> display third-party behavioral advertising or ad networks anywhere in the app or website.
              </li>
              <li>
                We do <strong>not</strong> knowingly collect personal information directly from children under 13 without parental involvement and consent.
              </li>
              <li>
                We do <strong>not</strong> offer child accounts or collect children&apos;s names, photos, voices, precise location, or advertising identifiers.
              </li>
              <li>
                A math-based <strong>Parental Gate</strong> protects account sign-in, registration, subscription/purchase screens, printable downloads, and external links (such as opening YouTube externally) so children cannot access them accidentally.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">3. Information We Collect</h2>
            <p className="font-semibold leading-relaxed">
              We collect only the minimum information required to operate the website and app:
            </p>
            <ul className="ml-5 list-disc space-y-2 font-semibold leading-relaxed">
              <li>
                <strong className="text-bark">Adult account information (optional):</strong> When a parent, guardian, or educator creates an account, we store your name, email address, country (US or Canada), and a securely hashed password. If you choose optional <strong>Sign in with Google</strong> (18+ adults only, behind the Parental Gate; may be disabled or unavailable until enabled in a future release), we receive only your basic Google account identifier, verified email address, and display name using the minimal scopes <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">openid</code>, <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">email</code>, and <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">profile</code>. We do <strong>not</strong> access Google Drive, Gmail, Contacts, Calendar, or YouTube account data, and we do <strong>not</strong> fetch or store Google profile photos. On the Android app, your authentication token is stored in encrypted device storage (Android Keystore).
              </li>
              <li>
                <strong className="text-bark">Subscription &amp; membership status:</strong> If you subscribe to a paid plan on the website, payments are handled by <strong>Stripe</strong>. We receive only your subscription status and reference IDs — we never see or store credit card numbers. On Android, future optional paid plans will be processed through Google Play Billing behind the Parental Gate.
              </li>
              <li>
                <strong className="text-bark">Local device storage &amp; optional progress sync:</strong> To support offline play, the app and website store game progress, sticker book unlocks, audio mute settings, and difficulty preferences locally in your browser/app storage (<code className="rounded bg-limestone px-1.5 py-0.5 text-bark">localStorage</code>). If an adult signs in, this non-personal game/sticker progress may be synced to that adult account.
              </li>
              <li>
                <strong className="text-bark">Contact form messages (adults only):</strong> Name, email address, optional subject, and message content when you choose to contact us.
              </li>
              <li>
                <strong className="text-bark">Essential cookies &amp; technical logs:</strong> Essential session/CSRF cookies for secure login and forms, plus standard server logs (such as IP address for basic security and abuse prevention). We do <strong>not</strong> use third-party analytics pixels, social tracking widgets, or behavioral profiling.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">4. How We Use Information</h2>
            <ul className="ml-5 list-disc space-y-2 font-semibold leading-relaxed">
              <li>Operating and maintaining the website, offline game assets, and Android app.</li>
              <li>Delivering Bible stories, games, audio content, and printable family resources.</li>
              <li>Managing optional adult accounts, parental access, and subscription entitlements.</li>
              <li>Syncing family game progress and sticker albums when a parent chooses to sign in.</li>
              <li>Responding to customer support, privacy, or account deletion requests.</li>
              <li>Sending optional double opt-in parent newsletters only when explicitly requested.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">5. Data Sharing &amp; Third-Party Services</h2>
            <p className="font-semibold leading-relaxed">
              We do <strong>not</strong> sell, rent, or trade personal information to third parties. We rely only on the essential infrastructure services listed below:
            </p>
            <ul className="ml-5 list-disc space-y-2 font-semibold leading-relaxed">
              <li>
                <strong className="text-bark">Web Hosting (Hostinger):</strong> Hosts our website, database, and backend API over encrypted HTTPS.
              </li>
              <li>
                <strong className="text-bark">Payment Processing (Stripe):</strong> Processes optional paid memberships on the website via hosted checkout. Stripe scripts are not loaded on children&apos;s content pages.
              </li>
              <li>
                <strong className="text-bark">Email Delivery (Resend):</strong> Delivers transactional account emails and double opt-in parent newsletters.
              </li>
              <li>
                <strong className="text-bark">Google Sign-In (optional, adults only):</strong> When enabled in a future release (currently optional and may be disabled), parents and guardians aged 18+ may sign in or link their account using Google Identity Services (web, loaded only on adult sign-in/account pages) or Android Credential Manager (app, behind the Parental Gate). We verify Google&apos;s cryptographic ID token on our server and request only <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">openid</code>, <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">email</code>, and <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">profile</code>. You may revoke access anytime from your Google Account settings or unlink Google inside your Family Account.
              </li>
              <li>
                <strong className="text-bark">Embedded Video (YouTube):</strong> Bible story videos on both our website and Android app use a <strong>click-to-play facade</strong> with privacy-enhanced YouTube embeds (<code className="rounded bg-limestone px-1.5 py-0.5 text-bark">youtube-nocookie.com</code>) and <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">rel=0</code>. No YouTube iframe or video player script loads until you tap Play. Our app itself contains zero ads, zero <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">AD_ID</code>, and zero ad SDKs. Once you press Play, YouTube/Google may receive standard technical data to stream and protect playback—including your IP address (approximate location), playback interactions, performance/error diagnostics, and YouTube session/player identifiers. Embedded players use strict sandboxing to reduce accidental navigation out of the app, and explicit links to open YouTube externally are protected behind the math-based Parental Gate.
              </li>
            </ul>
            <p className="rounded-xl border border-olive/30 bg-olivelight px-4 py-3 text-sm font-bold text-bark">
              All fonts are self-hosted on our domain. We do not use Google Analytics, Meta Pixel, ad SDKs, or third-party behavioral trackers.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">6. Data Security &amp; Retention</h2>
            <p className="font-semibold leading-relaxed">
              We use reasonable administrative and technical safeguards to protect your information, including encrypted HTTPS connections, hashed passwords, token-based authentication for the mobile app, and restricted server access.
            </p>
            <p className="font-semibold leading-relaxed">
              We keep account and contact information only as long as necessary to provide the service, manage active subscriptions, respond to inquiries, or comply with legal obligations. Local device progress stays on your device until cleared by you or by uninstalling the app.
            </p>
          </section>

          <section className="space-y-3 rounded-2xl border-2 border-olive/30 bg-olivelight p-5">
            <h2 className="font-story text-xl font-bold text-bark">7. Parental Rights &amp; Data Deletion</h2>
            <p className="font-semibold leading-relaxed text-bark">
              Parents, guardians, and adult users in Canada, the United States, and elsewhere may request access to, correction of, or complete deletion of their account and personal data at any time.
            </p>
            <p className="font-semibold leading-relaxed text-bark">
              You can permanently delete your account yourself at any time on our{' '}
              <Link
                href={route('account.delete.show')}
                className="font-extrabold text-dusk underline decoration-amberlamp decoration-2 underline-offset-2 hover:text-amberdeep"
              >
                Account Deletion page (/account/delete)
              </Link>{' '}
              or inside the Android app under the <strong>Parents</strong> tab. Deletion immediately revokes active sessions and tokens, removes your linked Google identifier (if connected), and deletes synced family progress.
            </p>
            <p className="font-semibold leading-relaxed text-bark">
              You may also email{' '}
              <a
                href="mailto:Jonaszanini@gmail.com?subject=Privacy%20%2F%20Data%20Deletion%20Request"
                className="font-extrabold text-dusk underline decoration-amberlamp decoration-2 underline-offset-2 hover:text-amberdeep"
              >
                Jonaszanini@gmail.com
              </a>{' '}
              with the email address associated with your account (or contact submission). We aim to respond within <strong>5 business days</strong> and will send you a confirmation once your personal data has been deleted (within 30 days, except where limited retention is required by law or payment records).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">8. Changes to This Policy</h2>
            <p className="font-semibold leading-relaxed">
              If we update our practices or add new features (such as Google Play Billing for optional subscriptions), we will post the revised Privacy Policy on this page with an updated effective date.
            </p>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-sanddark pt-5 text-xs font-bold text-barksoft">
            <span>Effective Date: December 31, 2026</span>
            <Link
              href={route('contact.create')}
              className="text-dusk underline decoration-amberlamp underline-offset-2 hover:text-amberdeep"
            >
              Contact Form
            </Link>
          </footer>
        </StorybookCard>
      </div>
    </SiteLayout>
  );
}
