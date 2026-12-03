# Official website specification
The Light of the World, The Gospel Animated

This file is the source of truth for the official website. The Web Developer bot reads it at the start of every turn and hands it unchanged to Cursor cloud agents. Do not invent scope outside this file. Do not write application code in this folder until a sprint brief says to. Site language is English (US). Chat with Jonas is Brazilian Portuguese when speaking to him, but this specification stays in English (US).

Owner: Jonas Zanini. Channel: "The Light of the World, The Gospel Animated". Implementing bot: Web Developer. Last updated: December 2, 2026.

Standing rules:
- Nothing paid is turned on without Jonas's explicit OK, with the cost stated in CAD first.
- Never edit an old migration. Add a new migration instead.
- No force push, and no rewrite of published history on main.
- Never commit secrets. The .env file stays out of git. Secrets live in GitHub Actions secrets and in the server .env on Hostinger.
- The site only displays content created by other bots. It does not originate episode text, printables, books, podcast audio, or link in bio copy.
- Stripe stays in test mode until Jonas explicitly approves live mode.


## 1. Goal and audience

Goal: a freemium official website that helps US and Canadian families find, trust, and use the channel's calm 2D animated Bible stories.

Public, search friendly pages include episode pages with youtube-nocookie embeds, written story pages, printable previews, about, privacy, contact, and terms. A paid members area serves Bunny.net Stream video plus PDFs and MP3s held in private storage and delivered only through signed, expiring URLs.

The official site is the main sales channel for printables and for membership. It has its own Stripe Checkout: one-time payments for paid printables, and subscriptions for membership. Etsy is used only to attract marketplace traffic and may link out. Do not integrate Gumroad.

Audience: Christian parents, grandparents, homeschoolers, and Sunday School teachers in the United States and Canada. The stories are for children ages 3 to 8, who may watch and play with a parent present. Accounts, checkout, and email capture are for adults only, behind a parental gate.

Tone: warm, calm, faithful, and not salesy. No flashing, no fast motion, no jump scares. The visual system should feel like the channel's soft storybook 2D style.

Scripture: NIrV only. Every page that quotes NIrV carries the required copyright notice. Stay inside the publisher's free quotation limits. Ask Jonas before anything larger.

Content owners (the site displays their work, it does not replace them):
- Distribution Coordinator posts episode texts, links, and files to the internal ingest API. Every ingest lands as a draft. Publishing is only Jonas's click in admin.
- Etsy & Printables Specialist (formerly called Printables & Etsy) owns PDFs, the free pack (lead magnet), and welcome email copy. It sends each printable to the site as printables/site.json (see Ingest below). Etsy is only for marketplace traffic. There is no Gumroad. The official site is the main sales channel for printables and for membership.
- KDP Publishing owns books. The site links out to Amazon.
- Podcast Distributor owns MP3s.
- Social Growth owns the social accounts. The site /links page is their bio link, and it stays as the public link in bio page.


## 2. Stack, repo, environments, and deploy

### Stack
- PHP 8.3
- Laravel, latest stable at the time of Sprint 1, then upgrade only in a dedicated PR
- Inertia.js and React
- Tailwind CSS
- MySQL
- Laravel Cashier for Stripe Billing
- Laravel Sanctum for the internal ingest API
- Pest for automated tests
- Vite for front end builds, run in CI and on local machines, never on the Hostinger shared server

### Design tokens

Jonas chose the storybook look of his HTML layout on December 2, 2026 (reference copy at /workspace/lotw-layout/layout.html on the bot box, analysis in /workspace/lotw-layout/ANALYSIS.md). Template art is never shipped; every image is our own channel art.

- cream #FFFDF6 (page background), linen #FFF7E2 (secondary surface)
- gold #FFD447 (primary CTA, badges), goldLight #FFEA9F (highlights)
- sky #2EB5E5, aqua #5CD1F5 (blue buttons and fills)
- meadow #6CC24A, meadowLight #8ED968 (greens)
- coral #F26B4E, coralLight #FF8B6B (alerts, accents), ochre #F59E2D (secondary warm)
- starry #24375E, starryLight #34446A (night panels, footer)
- ink #2B1D14 (text, borders, hard shadows)
- Headings: Fredoka 500/600/700, self-hosted woff2 (never Google Fonts)
- Body: Nunito 500 to 800, self-hosted woff2, base size 18px
- Cards: rounded-2xl (1.5rem), 3px ink border, hard shadow 0 6px 0 ink. Buttons: rounded-full pills, 2.5px ink border, shadow 0 4px 0 ink, press down on active. Inputs rounded-xl.
- No Tailwind CDN, no unpkg or other script CDNs; icons are bundled (lucide-react) at build time.
- Check text contrast (WCAG AA) on gold and sky fills.

### Repo
Public repository: https://github.com/jonaszanini/TheLightOfTheWorldGospel
Jonas approved this public repo on December 2, 2026. Keep it public. Ignore any later mention of a private repo named lightoftheworld. That name is not used.

Production domain: thelightoftheworldgospel.com (Jonas confirmed on December 2, 2026). It is registered in Jonas's Hostinger account and points at the shared plan with Hostinger's free lifetime SSL. lightoftheworldkids.com is not in this Hostinger account and is not used.

.gitignore must exclude .env, vendor/, node_modules/, and build caches. A .env.example with empty or placeholder values is committed. README covers local setup on both Windows XAMPP and Linux.

### Environments
Local Windows: PHP 8.3 via XAMPP (or an equivalent Windows PHP 8.3 plus MySQL plus Apache or Nginx), Composer, Node, and Vite. Document setup without hard coded drive letters or absolute paths.

Local Linux: PHP 8.3, Composer, Node, MySQL, and the same Pest suite.

CI: GitHub Actions. PHP 8.3, Composer, Node, a test database (SQLite is acceptable if the suite stays honest, otherwise MySQL service), `php artisan test` (Pest), and `npm run build`.

Production: Hostinger shared hosting. The document root is the app's public/ directory. Artisan and other CLI commands on the server must use the PHP 8.3 binary, for example /opt/alt/php83/usr/bin/php, not the default host PHP. The binary path is configurable through a GitHub secret or variable named PHP_BINARY. The production .env is created on the server and is never committed.

Cross platform rule: code must run on Windows and Linux. Use DIRECTORY_SEPARATOR or Laravel/PHP path helpers. Never hard code /var/www, C:\\xampp, or similar machine paths in application code.

### Deploy pipeline
GitHub Actions runs on push to main, and only after tests pass. A manual workflow_dispatch run of main is also allowed (added with the deploy fix PR).

1. Test job: checkout, setup PHP 8.3 and Node, composer install, npm ci, copy .env.example to .env, generate APP_KEY, migrate the CI database, run Pest, run npm run build. Front end assets are built here, not on the server.

2. Deploy job: needs the test job to succeed. The workflow file exists from Sprint 1, but the deploy job is gated so it no-ops or is skipped until the deploy secrets below are present. When secrets exist, the job connects over SSH and rsyncs the release to Hostinger (exclude .env, node_modules/, tests, .git, and other non-runtime files). It uploads the already built public/build assets from CI. On the server, using PHP_BINARY, it runs migrations and Laravel caches, for example:
   `$PHP_BINARY artisan migrate --force`
   `$PHP_BINARY artisan config:cache`
   `$PHP_BINARY artisan route:cache`
   `$PHP_BINARY artisan view:cache`
Do not run Composer in a way that needs a newer PHP than 8.3. Do not run npm or Vite on Hostinger.

### Required GitHub secrets (names only)
Required before the first real deploy:
- HOSTINGER_SSH_HOST
- HOSTINGER_SSH_USER
- HOSTINGER_SSH_KEY
- HOSTINGER_SSH_PORT
- HOSTINGER_DEPLOY_PATH
- PHP_BINARY

### Hostinger production (status December 2, 2026)
- Account: shared hosting order 1005699075, account user u372714627. The website thelightoftheworldgospel.com was created as an addon site on the existing plan (no cost).
- Hostinger root directory: /home/u372714627/domains/thelightoftheworldgospel.com/public_html.
- App directory (HOSTINGER_DEPLOY_PATH): /home/u372714627/domains/thelightoftheworldgospel.com/laravel. The server .env lives at laravel/.env and is never in git (rsync excludes .env and storage/).
- Web root layout: public_html becomes a symlink to laravel/public after the first successful deploy. Hostinger's default page is kept as public_html.hostinger-default-<timestamp>.
- PHP: the website runs PHP 8.3 (8.3.37). CLI binary for artisan: /opt/alt/php83/usr/bin/php (PHP_BINARY). Confirm with `-v` over SSH on first login.
- SSH: host 82.112.247.9, port 65002, user u372714627, key based. A dedicated ed25519 deploy key was generated for GitHub Actions; its public key must be authorized in hPanel, Advanced, SSH Access.
- Database: MySQL u372714627_lotw, user u372714627_lotw, DB_HOST localhost from the server. The password is only in the server .env.
- SSL: Hostinger lifetime SSL active, HTTPS redirect on, Hostinger CDN on.
- Workflow: .github/workflows/deploy.yml (name "Deploy"). The six secrets above are set in the repo.
- Deploy status: ENABLED as of December 2, 2026 (Toronto time). PR #2 (deploy workflow fix) was squash-merged as e7e5a359f03c8784b5abba29570c5fb996c5520e. Deploy run https://github.com/jonaszanini/TheLightOfTheWorldGospel/actions/runs/46934576753 succeeded (test and deploy jobs). Each push to main deploys after tests pass; the workflow also supports manual workflow_dispatch.
- Live: public_html is a symlink to laravel/public (Hostinger default page kept as public_html.hostinger-default-20261202174819). https://thelightoftheworldgospel.com serves /, /privacy, /contact with 200; /register is 404. Server CLI check: PHP 8.3.37 via /opt/alt/php83/usr/bin/php (the default `php` on the server is 8.2.36, never use it for artisan).

Runtime app values (APP_KEY, database, mail, Stripe, Bunny, and similar) live in the server .env, not in the repo. Do not add those to GitHub until a later sprint needs them in CI, and only after Jonas's OK with the cost in CAD.


## 3. Data schema

Use migrations that are additive only. Use slugs for public resources, published_at for anything that can go live, and soft deletes where a restore would matter (users, episodes, stories, series, media, printables, audio, books, subscribers). Status enums are draft or published unless noted. Ingest and admin may write drafts. Only an admin Publish action sets status to published and stamps published_at.

users
- id (bigint, PK)
- name (string)
- email (string, unique)
- email_verified_at (timestamp, nullable)
- password (string)
- role (enum: admin, member; default member)
- adult_confirmed_at (timestamp, nullable; set when the parental gate is passed at registration)
- country (string, nullable)
- locale (string, default en)
- Cashier columns: stripe_id, pm_type, pm_last_four, trial_ends_at
- remember_token
- timestamps, deleted_at

subscriptions and subscription_items
- Laravel Cashier standard tables and columns (including stripe_id, stripe_status, stripe_price, quantity, trial_ends_at, ends_at). Plan definitions live in config, not as editable ad hoc rows: monthly and yearly, priced in CAD and in USD, values filled only after Jonas's OK.

series (books of the Bible)
- id, slug (unique), title, testament (enum: old, new), sort (unsigned integer), description (text, nullable)
- timestamps, deleted_at

stories
- id, series_id (FK), slug (unique per series or globally unique), title
- bible_reference (string), verse_text (text, nullable, NIrV), body (longtext)
- seo_title, seo_description
- status (enum: draft, published), published_at (nullable)
- timestamps, deleted_at

episodes
- id, number (unsigned integer, unique, nullable until assigned), slug (unique), title
- series_id (FK, nullable), story_id (FK, nullable)
- bible_reference, verse_text, summary (text), story_text (longtext)
- parent_questions (json, nullable), prayer (text, nullable)
- youtube_id (string, nullable), bunny_video_id (string, nullable)
- duration_seconds (unsigned integer, nullable), thumbnail_path (string, nullable)
- seo_title, seo_description
- source (enum: ingest, admin)
- status (enum: draft, published), published_at (nullable)
- timestamps, deleted_at

media_assets
- id
- disk (string; local public, local private, or an S3 compatible disk)
- path (string; stored with directory separators safe for the disk, never a machine absolute path)
- kind (enum: image, video, pdf, mp3, other)
- visibility (enum: public, private)
- mime (string), size_bytes (bigint), checksum (string, nullable)
- optional morph owner (owner_type, owner_id)
- timestamps, deleted_at

printables
- id, slug (unique), title, summary (text, nullable), description (text, nullable)
- age_range (string, nullable), verse_text (text, nullable, NIrV)
- episode_id (FK, nullable), preview_asset_id (FK to media_assets, nullable)
- access (enum: free, member, paid)
- price_cad_cents (unsigned integer, nullable), price_usd_cents (unsigned integer, nullable), filled only after Jonas's OK
- etsy_url (string, nullable; marketplace traffic only, not the checkout path)
- status (enum: draft, published), published_at (nullable)
- timestamps, deleted_at
The ingest payload printables/site.json maps onto this row plus its file list. There is no Gumroad field.

printable_files (file list for a printable)
- id, printable_id (FK), media_asset_id (FK to media_assets), sort (unsigned integer), label (string, nullable)
- timestamps, deleted_at

audio_tracks
- id, slug (unique), title, episode_id (FK, nullable)
- asset_id (FK to media_assets)
- duration_seconds (unsigned integer, nullable)
- status (enum: draft, published), published_at (nullable)
- timestamps, deleted_at

books (KDP links only; the file is not hosted here)
- id, slug (unique), title, subtitle (nullable), description (text, nullable)
- cover_asset_id (FK to media_assets, nullable), external_url (string, Amazon URL)
- price_display (string, nullable), sort (unsigned integer)
- status (enum: draft, published), published_at (nullable)
- timestamps, deleted_at

link_in_bio_links
- id, label, url, sort (unsigned integer), is_active (boolean, default true)
- icon (string, nullable)
- timestamps, deleted_at
Social Growth owns the copy and destinations. This table powers GET /links, which is the bio link for the social accounts.

orders (Stripe Checkout one-time purchases, mainly paid printables)
- id, user_id (FK, required; adult account only)
- email (string)
- stripe_checkout_session_id (string, unique, nullable), stripe_payment_intent_id (string, nullable)
- status (enum: pending, paid, failed, refunded, canceled)
- currency (string; cad or usd), amount_total_cents (unsigned integer)
- paid_at (timestamp, nullable)
- timestamps, deleted_at

order_items
- id, order_id (FK), printable_id (FK, nullable)
- title (string; snapshot), slug (string, nullable)
- quantity (unsigned integer, default 1)
- unit_amount_cents (unsigned integer), currency (string)
- timestamps

After an order is paid, the buyer receives signed, expiring download links by email and can reopen them from the account downloads page (new signed URLs, same expiry rules, about 10 minutes).

lead_magnets (the free pack written by Etsy & Printables Specialist)
- id, slug (unique), title, summary (text, nullable), body (longtext, nullable)
- file list via media_assets (same pattern as printable_files, or a simple asset_id)
- status (enum: draft, published), published_at (nullable)
- timestamps, deleted_at

email_copies (welcome email copy written by Etsy & Printables Specialist; the site stores and can send it)
- id, slug (unique; for example welcome_1, welcome_2), subject, body (longtext)
- status (enum: draft, published)
- approved_at (timestamp, nullable; only Jonas's approval stamps this)
- timestamps, deleted_at
The site may store this copy from ingest as a draft. Sending anything to the newsletter list is never automatic and never happens without Jonas's explicit OK for that send.

api tokens
- Laravel Sanctum personal_access_tokens, with scoped abilities such as ingest:episodes, ingest:assets, ingest:printables, ingest:audio, ingest:books, ingest:links. Tokens are issued to bots, not to children, and are stored hashed by Sanctum.

ingest_logs
- id, token_id (nullable), endpoint (string)
- idempotency_key (string; unique with token_id)
- status (enum: accepted, rejected, duplicate)
- subject_type, subject_id (nullable)
- payload (json), response (json, nullable)
- ip (string, nullable)
- timestamps
A repeated idempotency key from the same token returns the original result and does not create a second content row.

newsletter_subscribers (adults only, double opt-in)
- id, email (unique)
- adult_confirmed_at (timestamp, required for a row to be stored)
- consent_text (text), consented_at (timestamp)
- confirmation_token (string, nullable), confirmed_at (timestamp, nullable)
- unsubscribed_at (timestamp, nullable)
- source (string, nullable), ip_hash (string, nullable)
- timestamps, deleted_at
Do not store a child's name or a family member's relationship. Email capture is blocked until the parental gate passes. Storing a subscriber or storing welcome copy is not permission to send. Sending to the list is never automatic and needs Jonas's explicit OK for that send.

contact_messages
- id, name, email, subject (string, nullable), body (text)
- ip (string, nullable), user_agent (string, nullable)
- handled_at (timestamp, nullable)
- timestamps

pages (legal and static text)
- id, slug (unique; examples: about, privacy, terms)
- title, body (longtext)
- seo_title, seo_description
- published_at (nullable)
- timestamps


## 4. Routes

Public (no account):
- GET /
- GET /episodes
- GET /episodes/{slug}
- GET /stories/{book} (book is a series slug, the Bible book index)
- GET /stories/{book}/{slug} (one written story; needed for a stable canonical URL)
- GET /printables (catalog: free previews, member teasers, and paid items)
- GET /printables/{slug}
- GET /books
- GET /podcast
- GET /links (link in bio)
- GET /about
- GET /privacy
- GET /terms
- GET /contact and POST /contact (honeypot plus rate limit, store in contact_messages)
- GET /parents (parental gate)
- GET /sitemap.xml
- GET /robots.txt
- GET /rss.xml (RSS of published episodes)

Public episode video uses a youtube-nocookie embed only. Public printable pages show previews, not the private files.

Auth, adults only:
- Parental gate (GET /parents, plus a session flag on success) must be passed before register, checkout, and any email capture, including newsletter signup.
- Standard Inertia auth routes: register, login, logout, forgot password, reset password, email verification.
- On registration, persist adult_confirmed_at on the user. Do not create an account without it.

Members and adult account holders (role member or admin, authenticated, email verified; an active subscription is required where the route serves membership media):
- GET /members
- Member video routes under /members (Bunny.net Stream player, signed playback)
- Member download routes under /members that redirect to or stream through signed, expiring URLs for private PDFs and MP3s (about 10 minutes expiry)
- GET /account/orders and GET /account/downloads (paid printable purchases; new signed, expiring URLs)

Printable shop checkout (authenticated, email verified, parental gate already passed, Stripe test mode until Jonas approves live):
- POST /printables/{slug}/checkout starts a Stripe Checkout session for a one-time payment
- Return and cancel URLs under /account/orders
Paid file delivery is only through signed, expiring URLs, emailed after payment and listed in the account.

Admin (role admin only, Jonas):
- GET /admin
- Drafts review queue with a Preview action and a Publish button. Publish is a human click only. No API or cron may publish.
- Content CRUD for series, stories, episodes, media_assets, printables, audio_tracks, books, link_in_bio_links, and pages
- Newsletter subscribers list and export
- Contact message inbox

Internal ingest API (Sanctum, scoped abilities, rate limited, every call written to ingest_logs):
- POST /api/v1/ingest/episodes
- POST /api/v1/ingest/episodes/{slug}/assets
- POST /api/v1/ingest/stories
- POST /api/v1/ingest/printables (accepts the printables/site.json shape as a draft: title, slug, summary, age range, NIrV verse, access as free, member, or paid, and a file list)
- POST /api/v1/ingest/lead-magnets (free pack copy and files, draft only)
- POST /api/v1/ingest/email-copies (welcome email copy, draft only; never sends mail)
- POST /api/v1/ingest/audio
- POST /api/v1/ingest/books
- POST /api/v1/ingest/links
- GET /api/v1/ingest/... status reads as needed
Every write requires an idempotency key (header Idempotency-Key). Every write creates or updates a draft only. Never publish from this API. Never send email from this API.

Stripe:
- POST /stripe/webhook (raw body, signature verified, CSRF excluded in the usual Cashier way). Handle both subscription events and one-time Checkout sessions for printables, then mark orders paid and issue signed download links.
- Subscription Checkout and Customer Portal routes, authenticated, behind the parental gate, test mode until Jonas approves live.


## 5. SEO

Every public page has a unique title, a unique meta description, and a canonical URL. Members, admin, auth, API, thanks, and other private or utility paths are noindex and are omitted from the sitemap.

Open Graph on public pages: og:title, og:description, og:image, og:url, og:type, plus a Twitter summary card. Episode pages should use the episode thumbnail.

JSON-LD, output in the document head:
- Organization on the site (channel name, logo, sameAs including the YouTube channel)
- VideoObject on episode pages
- CreativeWork on stories, printables, and books
- BreadcrumbList on nested public pages

GET /sitemap.xml lists only published public URLs. GET /robots.txt allows those public paths and disallows /members, /admin, /api, and auth paths. GET /rss.xml lists published episodes with title, summary, canonical link, and publish date.

Inertia SSR may not run on Hostinger shared hosting. Do not depend on a Node SSR process in production. Server-render all SEO-critical tags in the Blade root template head (title, description, canonical, robots, Open Graph, Twitter, and JSON-LD). Controllers pass those values into the root view so crawlers see them in the first HTML response. Inertia page props still hydrate the React app for the visible body.


## 6. Privacy and child safety rules

Treat this as a merge blocking checklist.

- [ ] COPPA and PIPEDA apply. Default to collecting less, not more.
- [ ] Accounts, checkout, and email capture are adults only and sit behind the parental gate.
- [ ] The parental gate is a simple adult task (for example, typing a written-out number or a multiplication). A session flag records a pass. Registration also stores adult_confirmed_at.
- [ ] Never collect a child's name, photo, voice, or location. Do not offer child profiles.
- [ ] No ads anywhere on the site.
- [ ] No third-party trackers, pixels, or chat widgets on kids' pages. If analytics are ever added, they need Jonas's OK, must be cookieless, and must stay off kids' pages.
- [ ] No Google Fonts CDN, no third-party font host, no third-party script on kids' pages. YouTube embeds, when present, use youtube-nocookie.com only.
- [ ] Games store nothing personal. Progress, if any, stays in the browser (localStorage) and is not sent to the server as personal data.
- [ ] Privacy policy and contact page ship in Sprint 1 and stay linked in the footer.
- [ ] Terms ship in Sprint 1. NIrV copyright notice appears on every page that quotes the text.
- [ ] Newsletter subscribers are adults, with consent text stored, and with double opt-in before any mail is sent. Sending to the list is never automatic and needs Jonas's explicit OK for that send.
- [ ] Private PDFs, MP3s, and members video are not in a public disk. Access is through signed, expiring URLs or signed Bunny playback.
- [ ] No personal data in application logs. Hash IPs if a hash is required for abuse control.
- [ ] Forms use CSRF, validation, a honeypot, and a rate limit.


## 7. Sprints

Each sprint is small and ships as one pull request. Do not start a later sprint in the same PR. Sprint 1 is next.

Sprint 1, DONE (December 2026): scaffold. Laravel on PHP 8.3, Inertia.js, React, and Tailwind with the storybook design tokens (Fredoka display, Nunito body). App layout, home placeholder, privacy, terms, and contact form with honeypot and rate limit. Pest tests, CI, and deploy workflow (gated on secrets). Live at thelightoftheworldgospel.com.

Sprint 2, DONE (PR #5, merged December 3, 2026): episodes and public SEO. Schema additions: `series`, `stories`, `episodes` (with `video_type` episode or short and `age_range`). Routes: `/episodes`, `/episodes/{slug}`, `/stories/{book}`, `/stories/{book}/{slug}`, `/sitemap.xml`, `/rss.xml`, dynamic `/robots.txt`. Public episode video uses click-to-play then `youtube-nocookie.com` only (no YouTube request on first paint). Thumbnails stored on the public disk, not hotlinked from `i.ytimg.com`. Seed: `database/seeders/data/youtube-public-videos.json` (15 public channel items) via `YoutubePublishedContentSeeder`; ongoing RSS upsert via `php artisan lotw:import-youtube-feed` (new rows draft). Blade head renders canonical, Open Graph, Twitter, and JSON-LD (Organization and WebSite on home, VideoObject on episodes). Shorts stored but listed separately from long episodes on the index.

Sprint 3, DONE (December 2026): admin and draft or publish. `users.is_admin` (additive migration). Admin session login at `/admin/login` (no public registration); `php artisan lotw:create-admin {email}` with hidden prompt or `--password-file=`. Admin dashboard with drafts queue (episodes and stories), Preview routes (public page shell plus Draft preview banner, noindex), Publish and Unpublish POST actions only from authenticated admin. CRUD for episodes, stories, and series (validation, unique slugs, thumbnail upload to public disk). All `/admin` responses send `X-Robots-Tag: noindex, nofollow`; excluded from sitemap; `robots.txt` disallows `/admin`. Deploy: `public/storage` symlink via `ln -s` on Hostinger (PHP `exec()` disabled).

Sprint 4, IN REVIEW: internal ingest API. Sanctum tokens with scoped abilities on dedicated ingest service users, idempotency keys, ingest_logs, always-draft writes, and tests that prove a valid token cannot publish, cannot send email, and an invalid or under-scoped token cannot write. The printables endpoint accepts the printables/site.json shape (title, slug, summary, age range, NIrV verse, access as free, member, or paid, and a file list). Also accepts draft lead magnet and welcome email copy. Nothing ingested is sent to the list. See docs/INGEST_API.md.

Sprint 5, IN REVIEW: auth, parental gate, and Stripe in test mode only. Adult-only register and login, parental gate before register and checkout, Cashier subscriptions (monthly and yearly, CAD and USD) with price IDs from env only, Stripe Checkout and Customer Portal, webhook with signature verification, members placeholder behind active subscription, storybook Inertia auth pages, noindex on private routes, MAIL_MAILER=log default (no production mail). One-time printable purchases wait for Sprint 7.

Sprint 6a, DONE (December 2026): public printables catalog and show pages with public WebP previews (ingest `POST /printables/{slug}/previews` and admin upload), entitlement-based signed PDF downloads from the private disk, admin printables and bedtime/morning audio CRUD (category `bedtime` or `morning`, optional public WebP backgrounds on `audio/backgrounds/` with 16:9 desktop and optional 9:16 phone art; MP3 stays private), public `/bedtime-audio` teaser (bedtime prayer + morning thank-you copy), and `/members/bedtime` player with Bedtime/Morning tabs, full-bleed track backgrounds, sleep timer on Bedtime only, and signed MP3 streaming with HTTP Range. Home and header link to printables and bedtime teaser. Bunny.net Stream member video is still pending Jonas's OK (cost in CAD first).

Sprint 6b (pending): Bunny.net Stream member video and related signed playback. Do not create a Bunny account or spend bandwidth until Jonas's OK with the cost in CAD. Mini-games (Hidden Objects, Coloring Studio, Quiz) are not in Sprint 6; they ship in a dedicated sprint after Sprint 7. Entitlement rules (`canPlayGame`, yearly perks) landed in Sprint 5.

Sprint 7: link in bio page (GET /links, Social Growth owns the copy; this page is the bio link for the social accounts), printables catalog and show pages, the printables shop (Stripe Checkout one-time payments in test mode, orders and order_items, signed expiring download links emailed after payment and shown in the account), books (KDP outbound links only), and podcast pages. Ingest must already accept printables/site.json plus lead magnet and welcome email copy as drafts (from Sprint 4). Etsy links are optional outbound marketplace links only. No Gumroad. This sprint depends on Sprint 5 (auth, parental gate, Stripe test mode). Do not turn on live charges without Jonas's OK, with the cost in CAD.

Sprint 8: launch hardening. Domain and DNS (after Jonas's OK), Search Console, backups, security headers, and a weekly maintenance routine (dependency audits, backup check, Search Console errors, broken links, Stripe webhook failures, disk use). Quiet when nothing needs attention.


## 8. Quality checklist before every merge

- Read the full diff on the head SHA of the PR, not an older commit.
- CI is green on that same head SHA.
- Check the UI at desktop width and at 390px phone width.
- Lighthouse targets, once pages have real content: mobile performance and accessibility at 90 or above on home and on a representative episode page, and no unexpected third-party requests.
- Kids' pages make no third-party requests other than a youtube-nocookie embed when the page is an episode that includes one. No Google Fonts, no trackers, no chat, no ads.
- No secrets, .env files, keys, or tokens in the repo.
- Migrations are additive only. Never edit an old migration that may already have run.
- The change works on Windows and Linux (DIRECTORY_SEPARATOR or framework path helpers, no hard coded machine paths).
- Pest covers new behavior: public pages, contact honeypot and rate limit, draft versus published visibility, parental gate, Stripe webhook signature (when that sprint lands), signed URL expiry, and ingest ability plus draft-only behavior (when those sprints land).
- CSRF and validation on every form. Security headers in place as the app matures (CSP, HSTS, X-Frame-Options, Referrer-Policy).
- Members, admin, and auth routes stay out of the sitemap and are noindex.


## 9. Open decisions needing Jonas

Nothing paid or externally provisioned is turned on until Jonas gives an explicit OK, with the cost stated in CAD first.

1. Domain name: decided, thelightoftheworldgospel.com, already owned in Jonas's Hostinger account. No purchase needed.
2. Prices in CAD and USD, including membership (monthly and yearly) and one-time printable prices. Needs Jonas's OK, with the cost in CAD, before creating Stripe products, prices, or any checkout.
3. Hostinger plan and site. Needs Jonas's OK, with the cost in CAD, before purchasing, changing, or deploying to a Hostinger plan or site.
4. Bunny.net account. Needs Jonas's OK, with the cost in CAD, before creating the account, a Stream library, or any paid bandwidth.
5. Email service. Needs Jonas's OK, with the cost in CAD, before signing up or sending production email (transactional mail, double opt-in confirmations, contact notifications, order download emails, and any newsletter or welcome send). Sending to the list is never automatic.

Stripe stays in test mode until Jonas explicitly approves live mode, with the cost in CAD stated first.


## 10. Decision log

- December 2, 2026: Jonas approved the official site repository as the public GitHub repo jonaszanini/TheLightOfTheWorldGospel. The repo stays public. Secrets are never committed. The previously considered private name lightoftheworld is not used. Ignore any mention of making that private repo the site repo.
- December 2, 2026: Jonas chose the domain lightoftheworldkids.com. Buying and DNS still need his OK, with the cost in CAD, if the domain is not already owned. Superseded the same day, see below.
- December 2, 2026: The official site is the main sales channel for printables and for membership, with its own Stripe Checkout for one-time printable purchases and for subscriptions. Etsy is only for marketplace traffic. No Gumroad.
- December 2, 2026: The printables bot is named Etsy & Printables Specialist. It sends each printable to the site as printables/site.json (title, slug, summary, age range, NIrV verse, access as free, member, or paid, and a file list). Ingest accepts that shape as a draft. The bot also writes the free pack (lead magnet) and welcome email copy, which the site stores. Sending to the list is never automatic and needs Jonas's explicit OK.
- December 2, 2026: Social Growth owns the social accounts. The site /links page is their bio link.
- December 2, 2026: Jonas confirmed on a call that thelightoftheworldgospel.com is the production domain. lightoftheworldkids.com is not in this Hostinger account. The site was created on the existing Hostinger shared plan (order 1005699075), with a MySQL database and free SSL. Nothing paid was turned on.
- December 2, 2026: Deploy enabled. Workflow fix PR #2 merged as e7e5a35, first deploy succeeded, and the site went live on thelightoftheworldgospel.com. Stripe is still in test mode and no content is published.
- December 2, 2026: Pinterest business account @TheLightOfTheWorldGospel claims thelightoftheworldgospel.com; the p:domain_verify meta tag is in the root layout head (PR #3, merge a954d79). Social bio links use thelightoftheworldgospel.com.
- December 2, 2026: Jonas adopted the visual style of his HTML layout (Fredoka, storybook palette, ink borders and hard shadows), replacing Fraunces, navy and soft gold. Its login, signup and members screens are the reference for Sprints 5 and 6, adapted to the privacy rules: no child names, ages or profiles, parental gate before signup, checkout and email capture, youtube-nocookie publicly and Bunny for members, no prices until Jonas approves them. Games, stars and badges are not in scope until he asks. Template art is replaced with our own images.
- December 2, 2026: YouTube channel URL is https://www.youtube.com/@TheLightOfTheWorldGospel (YOUTUBE_CHANNEL_URL).
- December 3, 2026: Hostinger disables PHP exec(); deploy creates public/storage with ln -s.
- December 3, 2026: Sprint 5 — adult auth, parental gate (`/parents`), Stripe Cashier in test mode only (`sk_live_` blocked), membership join page shows “Membership opens soon” until env price IDs exist, queue default `sync` for Hostinger (no worker required).
- December 3, 2026: Jonas approved membership **display** pricing in CAD: **$7.00/month** and **$59.00/year**, each with a **7-day free trial**. Stripe price IDs stay in `.env` only; USD IDs remain optional. `SUBSCRIPTIONS_LIVE` defaults false (waitlist + free coloring pack email; checkout disabled). Transactional email may use Resend when `RESEND_API_KEY` is set. Episode early access uses `published_for_members_at` and `published_public_at`.
- December 3, 2026: **TODO (post Sprint 5):** member welcome email copy ships from Etsy & Printables Specialist via `POST /api/v1/ingest/email-copies`; registration sends verify-email only until that copy is approved and wired.
- December 3, 2026: Sprint 4 ingest stores bot changes to already-published episodes, stories, printables, and similar rows as **pending `content_revisions`** (HTTP 202). Live fields stay untouched until Jonas clicks Apply in admin. Applying keeps the row published and sends no mail.
- December 3, 2026: Printables ingest is **two steps**: `POST /api/v1/ingest/printables` accepts the real `*.site.json` shape (verse object, `members` normalized to `member`, file placeholders by `name`), then `POST /api/v1/ingest/printables/{slug}/files` uploads each PDF. Bot-local `path` values are stored for reference only.
- December 3, 2026: Ingested link-in-bio rows are saved with `is_active=false`, `https://` URLs only, and upsert by `external_id`. Only an admin may turn a link on.
- December 3, 2026: Ingest tokens are issued only to machine users (`is_ingest_service`, email `*@ingest.internal.lotw`) via `lotw:ingest-token` / `lotw:ingest-revoke-token`. Admin users cannot call ingest even with a token.