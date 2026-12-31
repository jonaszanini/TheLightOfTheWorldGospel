# Operations, Architecture, Security & Roadmap Notes

Reference notes for **The Light of the World** (`https://thelightoftheworldgospel.com` | Android package `com.thelightoftheworldgospel.app`). Keep all secrets, passwords, SSH private keys, OAuth client secrets, keystore passwords, and `.env` values out of this file and out of Git.

---

## 1. Production Server, PHP & Deploy Workflow (Hostinger)

- **Domain:** `https://thelightoftheworldgospel.com`
- **Android Package ID:** `com.thelightoftheworldgospel.app`
- **Production Laravel Path:** `~/domains/thelightoftheworldgospel.com/laravel`
- **PHP CLI Mismatch:** Default SSH `php` on Hostinger is `8.2.37`, while production Laravel `13.48.0` runs on **`/opt/alt/php83/usr/bin/php`** (`8.3.38`). Always invoke `/opt/alt/php83/usr/bin/php` for Artisan commands over SSH.
- **SSH Access Note:** The `hostinger-lotw` SSH alias is not configured in the agent environment; SSH uses the existing deploy key setup (never print or commit keys).
- **Automated Deploys:** GitHub Actions SSH pipeline runs database migrations and rebuilds config/route caches automatically.
  - Verified on commit `099e383`: `database/migrations/2026_12_31_160000_add_plan_and_status_to_users_table.php` ran in **batch 9**.
  - Prior migration `database/migrations/2026_12_30_182033_add_family_progress_to_users_table.php` is in **batch 8**.
- **Migrations Policy:** Prefer `php artisan migrate --force` (via deploy or SSH) over manual phpMyAdmin SQL so Laravel's `migrations` table stays synchronized.
- **Database Backups:** Stored outside the public web root at `~/backups/lotw-db/`.
  - Last verified full gzip dump: `lotw-20261231T210725Z.sql.gz` (28 tables, tested with `gzip`).
- **Hard Production Safety Prohibition:** **NEVER** run `migrate:fresh`, `migrate:reset`, `migrate:rollback`, `db:wipe`, `DROP TABLE`, or `TRUNCATE` on production. For manual SSH migrations, take a backup first and inspect `migrate:status` plus `migrate --pretend --force` before applying changes.
- **Conditional Android Build Rule (see `AGENTS.md`):**
  - **Web-only changes** (Laravel/PHP, Inertia/React UI, `/admin`, CSS, docs, or migrations without native plugin changes): do **NOT** run `npm run sync:android`, do **NOT** bump Android `versionCode` / `versionName`, and do **NOT** run Gradle builds or compile release `.aab` bundles.
  - **Native / Capacitor changes** (adding/updating Capacitor or native Android plugins in `package.json`, editing `capacitor.config.*`, editing anything under `android/**`, native permissions, Gradle, R8/ProGuard, or native bridge JS tied to newly installed native plugins): automatically treat a new Android release build as required before those features work inside the installed app. Flag **`ANDROID_BUILD_REQUIRED: YES`** prominently at the top of the final report, list the triggering native changes, check Gradle / AndroidX / target API 36 / R8 compatibility notes, and include the release checklist (`npm run sync:android`, bump `versionCode` / `versionName`, `.\gradlew.bat bundleRelease`, smoke test on Galaxy S25 Ultra). Do **NOT** bump versions or compile a signed `.aab` until Jonas explicitly confirms (`"prepare Android release"`).

---

## 2. Application Stack & Current Auth / Admin Architecture

- **Stack:** Laravel `13.48.0`, Inertia/React, Laravel Sanctum (`/api/v1/app/*`), Stripe subscriptions (`laravel/cashier`), MySQL, Capacitor 7 (Android), Laravel Pint (`vendor/bin/pint`), Pest (`php artisan test --compact`).
- **Admin Studio User Management (`/admin/users`):**
  - Labeled **"Family Accounts"** in the sidebar under **WORKSPACE & SITE**, directly above **Account & Profile**, in `resources/js/Layouts/AdminLayout.jsx`.
  - Controller: `app/Http/Controllers/Admin/UserAdminController.php`
  - UI: `resources/js/Pages/Admin/Users/Index.jsx`
  - Feature Tests: `tests/Feature/Admin/UserAdminTest.php`
  - Routes: `routes/admin.php` under `['web', 'admin.noindex']` and `['auth', 'admin']` (with CSRF protection).
- **Schema Columns on `users`:**
  - `plan`: `VARCHAR(32)`, default `'free'`, values `'free' | 'family' | 'admin'`, index `users_plan_index`.
  - `status`: `VARCHAR(32)`, default `'active'`, values `'active' | 'inactive'`, index `users_status_index`.
- **Security Invariants:**
  - Keep `plan`, `status`, and `is_admin` outside `#[Fillable]` in `app/Models/User.php` so public forms cannot mass-assign privileges.
  - Self-demotion and self-deactivation guards are enforced in `app/Http/Controllers/Admin/UserAdminController.php`.
- **Model Helpers & Entitlement Rules:**
  - `User::isActive()` and `User::effectivePlan()` in `app/Models/User.php`.
  - `app/Services/Entitlements/Entitlements.php`: `hasActiveMembership()` returns `false` for inactive accounts and `true` when `plan === 'family'` (in addition to admins and active Stripe subscribers).
- **Inactive Account Blocking & Token Revocation:**
  - Web login: `app/Http/Requests/Auth/LoginRequest.php` logs out and throws `ValidationException`.
  - Mobile/app API login (`/api/v1/app/auth/login`): `app/Http/Controllers/Api/V1/App/AuthController.php` returns `HTTP 403`.
  - Password resets and deactivation in `UserAdminController.php` revoke existing Sanctum tokens.
  - **Future Security Audit Item:** Confirm whether setting `status = 'inactive'` also invalidates already-active web sessions immediately, not only future logins and API tokens.
- **Play Console Testing Rule:** Create a dedicated non-admin reviewer account (`Family Plan`, `active`, no 2FA) inside `/admin/users`. Never share `Site Admin` credentials (`contato@thelightoftheworldgospel.com`) with reviewers.

---

## 3. Privacy, Compliance & Design System

- **Audience & Philosophy:** Children ages 3 to 8, parents, homeschoolers, and ministries/Sunday schools. Low-stimulation pacing, zero ads, zero timers, zero tracking/advertising IDs (verified bundle has no `AD_ID`), COPPA & PIPEDA compliant.
- **Design Tokens:**
  - Warm cream background: `#FAF5EA`
  - Soft sand cards: `#F2E6D0`
  - Espresso brown text/borders/footer: `#2B1D14`
  - Muted gold accents: `#E09F3E`
  - Sage green: `#6B8058`
  - Slate blue (active states): `#355570`
- **YouTube Embeds:** All story videos are free on YouTube and embedded in the web and app. Every embed must use privacy-enhanced mode (`youtube-nocookie.com/embed/...`) with `rel=0` (preserving existing query parameters) and be documented on `/privacy` (`resources/js/Pages/Privacy.jsx`).
  - Web player: `resources/js/Components/YouTubeFacade.jsx`
  - Shared/app player: `public/assets/shared/platform-bridge.js` (`mountYouTubePlayer`)
- **Billing Note:** In-app subscriptions inside the Android app generally require Google Play Billing; Stripe applies to web subscriptions accessed by signing in.
- **Currency Standard:** Display prices in `CAD$`.

---

## 4. Product Content & Deferred Unified Paywall Plan

- **Free vs. Paid Value:** Videos remain **100% free** (no paywall). Paid value (**Family Plan**, tentative planning range around `CAD$ 4.99–7.99/month` or `CAD$ 49.99–59.99/year`; optional **Ministry & Classroom Plan** later) unlocks interactive games, activities, printables, full bedtime audio library, quizzes, and stickers.
- **Implemented Adventure Games (20 stages each across 4 chapters):**
  - *The Good Shepherd's Path* — `/play/good-shepherd` (redirect from `/play/good_shepherd`, Luke 15:4–6)
  - *The Boat of Peace* — `/play/boat-of-peace` (Mark 4:39 & Isaiah 41:10)
  - *Follow the Star* — `/play/follow-the-star` (Starlit Desert Journey, Matthew 2:10 NIrV)
- **Planned Freemium Split for Adventures:** Chapter 1 (first 5 stages + 1 sticker) free per game; Chapters 2–4 (15 remaining stages + remaining stickers) behind `Family Plan` and the mathematical Parental Gate. Sticker Book currently tracks `0/12` (planned 4 stickers per adventure, 1 per chapter).
- **Pending Play & Learn Assets** (waiting on illustrator files standardized as `bloco_id_slug_type.png` + `manifest.json`): Hidden Objects, Coloring Studio, Family Bible Quiz, Stickers, "Who Am I in the Bible?" mini-game, and Bedtime Audio.
- **DEFERRED Rule:** Do **NOT** build paywall or chapter gates piecemeal yet. Wait until the remaining games and illustrator assets are ready so all access gates, Parental Gate screens, and Sticker Book rules are wired together in one unified pass.

---

## 5. Backlog / Upcoming Major Feature: Optional "Continue with Google" SSO

Planned across Laravel + Inertia/React + Sanctum + Capacitor 7:

- Keep behind a feature flag (`GOOGLE_AUTH_ENABLED=false`) until Google Cloud Console OAuth credentials (Web Client ID + Android Client ID with debug, upload, and Play App Signing SHA-1s) are configured.
- Use the **native Android Credential Manager plugin** (never WebView OAuth popups).
- Perform **RS256 server-side JWT verification** with strict `iss`, `aud`, `exp`, `email_verified`, and single-use `nonce` checks.
- Store an immutable `google_sub` column and allow nullable `password`.
- **NO auto-linking** of existing local accounts.
- **Hard block** public Google SSO for admin accounts.
- **Parental Gate isolation:** children's pages must **NOT** load `accounts.google.com/gsi/client`.
- **Mandatory deletion & store updates before enabling:** permanent account deletion flow (`/account/delete` + in-app/web/email `Jonaszanini@gmail.com`) and updated Google Play Data safety declarations.
