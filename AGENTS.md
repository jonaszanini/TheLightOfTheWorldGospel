<laravel-boost-guidelines>
=== foundation rules ===

# Laravel Boost Guidelines

## Foundational Context

This application is a Laravel application running on PHP 8.3. Always use the APIs that match the installed major version of each package — do not assume a version.

Before relying on a package's API, confirm its installed version:
- PHP packages: run `composer show --direct` to list direct dependencies with versions, or `composer show <vendor/package>` for a single package.
- JS packages: check `package.json` for the installed versions.

## Conventions

- You must follow all existing code conventions used in this application. When creating or editing a file, check sibling files for the correct structure, approach, and naming.
- Use descriptive names for variables and methods. For example, `isRegisteredForDiscounts`, not `discount()`.
- Check for existing components to reuse before writing a new one.

## Verification Scripts

- Do not create verification scripts or tinker when tests cover that functionality and prove they work. Unit and feature tests are more important.

## Application Structure & Architecture

- Stick to existing directory structure; don't create new base folders without approval.
- Do not change the application's dependencies without approval.

## Frontend Bundling

- If a frontend change doesn't show in the UI or you get a "Unable to locate file in Vite manifest" error, run `npm run build` or ask the user to run `npm run dev` or `composer run dev`.

## Documentation Files

- You must only create documentation files if explicitly requested by the user.

=== boost rules ===

# Laravel Boost

## Project Rules

- This project contains committed, area-grouped rules in `.ai/rules` when that directory exists, including path-scoped framework guidelines under `.ai/rules/boost`. Before you enter plan mode or create/edit any file, you MUST first: open @.ai/rules/index.md (it maps file globs to rule files), read every rule file whose globs cover the path(s) in scope, and run `grep -rin 'keyword' .ai/rules` to catch what a path match alone misses. Do not write code until you have read and are following every matching rule. If `.ai/rules` does not exist, continue without it.

## Artisan

- Run Artisan commands directly via the command line (e.g., `php artisan route:list`). Use `php artisan list` to discover available commands and `php artisan [command] --help` to check parameters.
- Inspect routes with `php artisan route:list`. Filter with: `--method=GET`, `--name=users`, `--path=api`, `--except-vendor`, `--only-vendor`.
- Read configuration values using dot notation: `php artisan config:show app.name`, `php artisan config:show database.default`. Or read config files directly from the `config/` directory.

## Tinker

- Execute PHP in app context for debugging and testing code. Do not create models without user approval, prefer tests with factories instead. Prefer existing Artisan commands over custom tinker code.
- Always use single quotes to prevent shell expansion: `php artisan tinker --execute 'Your::code();'`
  - Double quotes for PHP strings inside: `php artisan tinker --execute 'User::where("active", true)->count();'`

=== php rules ===

# PHP

- Always use curly braces for control structures, even for single-line bodies.
- Use PHP 8 constructor property promotion: `public function __construct(public GitHub $github) { }`. Do not leave empty zero-parameter `__construct()` methods unless the constructor is private.
- Use explicit return type declarations and type hints for all method parameters: `function isAccessible(User $user, ?string $path = null): bool`
- Use TitleCase for Enum keys: `FavoritePerson`, `BestLake`, `Monthly`.
- Prefer PHPDoc blocks over inline comments. Only add inline comments for exceptionally complex logic.
- Use array shape type definitions in PHPDoc blocks.

=== deployments rules ===

# Deployment

- Laravel can be deployed using [Laravel Cloud](https://cloud.laravel.com/), which is the fastest way to deploy and scale production Laravel applications.

=== tests rules ===

# Test Enforcement

- Add or update tests for behavior and logic changes when a test provides meaningful regression coverage.
- Pure copy, styling, and layout-only changes do not require new or updated tests.
- When test coverage applies, run the affected tests and ensure they pass.
- Test the changed behavior and its important failure modes, but do not add tests beyond them.
- Read the `testing-best-practices` skill before writing tests.

=== inertia-laravel/core rules ===

# Inertia

- Inertia creates fully client-side rendered SPAs without modern SPA complexity, leveraging existing server-side patterns.
- Components live in `resources/js/Pages` (unless specified in `vite.config.js`). Use `Inertia::render()` for server-side routing instead of Blade views.
- ALWAYS use `search-docs` tool for version-specific Inertia documentation and updated code examples.
- IMPORTANT: Activate `inertia-react-development` when working with Inertia client-side patterns.

# Inertia v2

- Use all Inertia features from v1 and v2. Check the documentation before making changes to ensure the correct approach.
- New features: deferred props, infinite scroll, merging props, polling, prefetching, once props, flash data.
- When using deferred props, add an empty state with a pulsing or animated skeleton.

=== laravel/core rules ===

# Do Things the Laravel Way

- Use `php artisan make:` commands to create new files (i.e. migrations, controllers, models, etc.). You can list available Artisan commands using `php artisan list` and check their parameters with `php artisan [command] --help`.
- If you're creating a generic PHP class, use `php artisan make:class`.
- Pass `--no-interaction` to all Artisan commands to ensure they work without user input. You should also pass the correct `--options` to ensure correct behavior.

### Model Creation

- When creating new models, create useful factories and seeders for them too. Ask the user if they need any other things, using `php artisan make:model --help` to check the available options.

## APIs & Eloquent Resources

- For APIs, default to using Eloquent API Resources and API versioning unless existing API routes do not, then you should follow existing application convention.

## URL Generation

- When generating links to other pages, prefer named routes and the `route()` function.

## Testing

- When creating models for tests, use the factories for the models. Check if the factory has custom states that can be used before manually setting up the model.
- Faker: Use methods such as `$this->faker->word()` or `fake()->randomDigit()`. Follow existing conventions whether to use `$this->faker` or `fake()`.
- When creating tests, make use of `php artisan make:test [options] {name}` to create a feature test, and pass `--unit` to create a unit test. Most tests should be feature tests.

=== laravel/v13 rules ===

# Laravel 13

- This project uses the streamlined Laravel 11+ structure: register middleware, exceptions, and routing in `bootstrap/app.php` and service providers in `bootstrap/providers.php`. There is no `app/Http/Kernel.php` or `app/Console/Kernel.php`, and commands in `app/Console/Commands/` auto-register.

## Database

- When modifying a column, the migration must include all of the attributes that were previously defined on the column. Otherwise, they will be dropped and lost.

- Laravel allows limiting eagerly loaded records natively, without external packages: `$query->latest()->limit(10);`.

### Models

- Casts can and likely should be set in a `casts()` method on a model rather than the `$casts` property. Follow existing conventions from other models.

=== pint/core rules ===

# Laravel Pint Code Formatter

- If you have modified any PHP files, you must run `vendor/bin/pint --dirty --format agent` before finalizing changes to ensure your code matches the project's expected style.
- Do not run `vendor/bin/pint --test --format agent`, simply run `vendor/bin/pint --format agent` to fix any formatting issues.

=== pest/core rules ===

# Pest

- This project uses Pest. Create tests with `php artisan make:test --pest {name}`.
- Do not include the test suite directory in `{name}`. Use `SomeFeatureTest`, not `Feature/SomeFeatureTest`.
- Read the `testing-best-practices` skill for guidance on coverage, naming, structure, dependency isolation, and review.
- Do not delete tests or test files without approval. They are part of the application.

## Running Tests

- Run the narrowest set of tests that covers the change. Pass a file path or `--filter=testName` to `php artisan test --compact`.
- Rerun a test after each change to it.
- Run `vendor/bin/pest` to call the test runner directly. It accepts the same file path and `--filter=testName` arguments.

=== inertia-react/core rules ===

# Inertia + React

- IMPORTANT: Activate `inertia-react-development` when working with Inertia React client-side patterns.

</laravel-boost-guidelines>

=== android release rules ===

# Android Release Rules (`com.thelightoftheworldgospel.app`)

1. **Web-only changes** (Laravel/PHP, Inertia/React UI, `/admin`, CSS, docs, or migrations without native plugin changes):
   - Do **NOT** run `npm run sync:android`, do **NOT** bump `versionCode` / `versionName`, and do **NOT** run Gradle builds or compile `.aab` bundles unless the user explicitly asks for a new Android release.
2. **Native / Capacitor changes** (adding/updating Capacitor or native Android plugins in `package.json`, editing `capacitor.config.*`, editing anything under `android/**`, native permissions, Gradle, R8/ProGuard, or native bridge JS tied to newly installed native plugins):
   - Automatically treat a new Android release build as required before those features work inside the installed app.
   - Flag **`ANDROID_BUILD_REQUIRED: YES`** prominently at the top of the final report, list which native changes triggered it, check Gradle / AndroidX / target API 36 / R8 compatibility notes, and include the exact release checklist (`npm run sync:android`, bump `versionCode` and `versionName` as needed, `.\gradlew.bat bundleRelease`, smoke test on Galaxy S25 Ultra).
   - Do **NOT** bump `versionCode` / `versionName` or compile a signed release `.aab` until Jonas explicitly confirms the batch of changes is ready for a new Play Console release (so multiple native edits can be bundled into a single release).
3. **When Jonas says `"prepare Android release"`** (or explicitly asks to publish changes to the Google Play app), run sync + bump + release checklist cleanly:
   - Keep `minSdkVersion = 24`, `compileSdkVersion = 36`, and `targetSdkVersion = 36` in `android/variables.gradle`.
   - Open `android/app/build.gradle` (never the root `android/build.gradle`) and increment `versionCode` by `1` inside `defaultConfig` (currently at `versionCode 2`).
   - Increment `versionName` accordingly (currently `"1.0.1"`, for example to `"1.0.2"`).
   - Run Capacitor sync (`npm run sync:android` or `npx cap sync android`) before compiling.
   - From `C:\xampp\htdocs\TheLightOfTheWorldGospel\android`, run `.\gradlew.bat bundleRelease` (use JDK 21 at `C:\Users\jonas\.jdks\jbr-21.0.13.1` if Java 25 causes `Unsupported class file major version 69`).
   - Confirm `BUILD SUCCESSFUL`, report the updated `versionCode`, `versionName`, and the path/timestamp of `android\app\build\outputs\bundle\release\app-release.aab`, and note the Galaxy S25 Ultra smoke-test checklist.
4. Never overwrite or reset signing configs, `applicationId`, or existing Play Store settings without explicit permission.

=== operations, security & roadmap rules ===

# Operations, Security & Roadmap Rules

Full reference: [docs/OPERATIONS_NOTES.md](docs/OPERATIONS_NOTES.md).

## Hostinger Production & Database Safety
- Production Laravel path: `~/domains/thelightoftheworldgospel.com/laravel` (domain `https://thelightoftheworldgospel.com`).
- Always use `/opt/alt/php83/usr/bin/php` (8.3.38) for Artisan commands over SSH (default SSH `php` is 8.2.37).
- Prefer `php artisan migrate --force` (GitHub Actions deploy or SSH) over manual phpMyAdmin SQL so `migrations` stays synchronized. Backups live in `~/backups/lotw-db/`.
- **NEVER** run `migrate:fresh`, `migrate:reset`, `migrate:rollback`, `db:wipe`, `DROP TABLE`, or `TRUNCATE` on production. For manual SSH migrations, back up first and check `migrate:status` + `migrate --pretend --force`.

## Auth, Admin & Security Invariants
- Admin Studio user management lives at `/admin/users` (**Family Accounts**, under **WORKSPACE & SITE** above **Account & Profile** in `resources/js/Layouts/AdminLayout.jsx`).
- Keep `plan`, `status`, and `is_admin` outside `#[Fillable]` in `app/Models/User.php`; preserve self-demotion and self-deactivation guards in `app/Http/Controllers/Admin/UserAdminController.php`.
- `app/Services/Entitlements/Entitlements.php` denies inactive users and grants `hasActiveMembership()` to admins, `plan === 'family'`, and active Stripe subscribers. Inactive login blocking is enforced on web (`app/Http/Requests/Auth/LoginRequest.php`) and API (`app/Http/Controllers/Api/V1/App/AuthController.php`, HTTP 403).
- Play Console reviewers must use a dedicated non-admin `Family Plan` (`active`, no 2FA) account created in `/admin/users` — never share `Site Admin` credentials.

## Compliance, YouTube Embeds & Pricing
- Target ages 3–8, COPPA & PIPEDA compliant: zero ads, zero timers, zero tracking/AD_ID. Display prices in `CAD$`.
- All embedded YouTube story videos must use `youtube-nocookie.com/embed/...` with `rel=0` (preserving existing query params) and be documented on `/privacy` (`resources/js/Pages/Privacy.jsx`).
- Android in-app subscriptions generally require Google Play Billing; Stripe covers web subscriptions.

## Deferred Paywall & Google SSO Backlog
- **Do NOT** build paywall or chapter gates piecemeal; wait until remaining Play & Learn games and illustrator assets (`bloco_id_slug_type.png` + `manifest.json`) are ready so all gates, Parental Gate screens, and Sticker Book rules ship together.
- Any future "Continue with Google" SSO stays behind `GOOGLE_AUTH_ENABLED=false` until configured, using native Android Credential Manager (no WebView popups), server-side RS256 JWT + nonce verification, immutable `google_sub`, no auto-linking, hard block for admins, zero `accounts.google.com/gsi/client` on kids' pages, and a mandatory `/account/delete` flow + Data safety update before enabling.

=== mandatory i18n policy ===

# Mandatory i18n Policy (`en`, `pt-BR`, `es`)

1. **Supported Locales & Scope**
   - `en` — Default (English)
   - `pt-BR` — Natural Brazilian Portuguese (**never** European Portuguese)
   - `es` — Warm neutral Latin American Spanish for young families
   - **Admin pages** (`resources/js/Pages/Admin/**`, `routes/admin.php`, `AdminLayout.jsx`) remain English-only unless Jonas requests otherwise.
   - All dictionaries are static and bundled locally for full offline Capacitor support (zero external translation APIs, zero Google Translate widgets, zero remote flag image CDNs, zero third-party runtime assets).

2. **Canonical Finalized Paths**
   - Modular JSON dictionaries: `lang/{en,pt-BR,es}/{common,home,play,adventures,web,auth,legal,app}.json`
   - Laravel PHP language files: `lang/{en,pt-BR,es}/{auth,passwords,pagination,validation}.php`
   - Backend helper: `app/Support/I18n.php` (`App\Support\I18n`)
   - Middleware & controller: `app/Http/Middleware/SetLocale.php` (`?lang=` → `lotw_locale` cookie `SameSite=Lax`, 1-year TTL, allowlisted `['en', 'pt-BR', 'es']` → default `'en'`), `app/Http/Controllers/LocaleController.php` (`POST /locale`, `route('locale.update')`)
   - Shared JS helper: `public/assets/shared/i18n.js` (`createTranslator`, `normalizeLocale`, `readStoredLocale`, `writeStoredLocale`, `syncDocumentLang`, `SUPPORTED_LOCALES`)
   - Web React hook: `resources/js/hooks/useI18n.js` (`useI18n()`)
   - Capacitor React provider/hook: `app-src/lib/i18n.jsx` (`AppI18nProvider`, `useAppI18n()`, persisting strictly in `localStorage` key `lotw_locale`, never calling `POST /locale`)
   - Language switcher UI: `resources/js/Components/LanguageSwitcher.jsx` (inline `Globe` SVG + `EN`/`PT`/`ES` closed trigger, native names `English`, `Português (Brasil)`, `Español`, `44px+` touch targets, zero country flags)
   - Vite aliases: `@lang` → `lang/` in both `vite.config.js` and `vite.app.config.js`

3. **Zero Hardcoded User-Facing Text & Parity Rules**
   - Every future feature, fix, modal, `aria-label`, `title`, tooltip, placeholder, confirmation pill, error message, `<title>`, and meta description must use i18n keys.
   - Add new strings **simultaneously** to `en`, `pt-BR`, and `es` with identical `{placeholder}` tokens in `*.json` files and identical `:placeholder` tokens in Laravel `*.php` files, and zero empty values.

4. **Strict Preservation Invariants**
   - **Never translate** internal IDs, route slugs, filenames, SVG/asset keys, quiz answer keys / `correctIndex`, Hidden Objects target IDs, sticker IDs / `legacyAliases`, or IndexedDB/`localStorage` keys (`lotw_locale`, `lotw_coloring_studio`, `paint_layers`, `lotw_coloring_progress`, `lotw_hidden_objects_progress`, `lotw_family_quiz_progress`, `lotw_sticker_book`, `lotw_sticker_board`, `lotw_good_shepherd_progress`, `lotw_boat_peace_progress`, `lotw_follow_star_progress`).
   - Keep `The Light of the World`, `THE GOSPEL ANIMATED`, `thelightoftheworldgospel.com`, email addresses, external YouTube URLs, and `CAD$` pricing consistent across all locales.
   - Keep `DELETE` as the universal confirmation keyword for `/account/delete` (matching `app/Http/Requests/Auth/AccountDeleteRequest.php`).
   - Keep URLs unbroken (no `/pt-br/` or `/es/` path prefixes).

5. **Scripture, Legal & English-Only Audio Rules**
   - Keep `NIrV` and Biblica copyright notices strictly in `en`. In `pt-BR` and `es`, use warm, original child-friendly storybook paraphrases citing localized book, chapter, and verse only — **never** attribute AI-translated Scripture as `NIrV`.
   - Flag any new Scripture quotes or legal policy changes for human review across all 3 locales. Translated `Privacy.jsx` and `Terms.jsx` carry a top notice stating the English version governs for legal reference until human legal review is completed, and document the strictly functional `lotw_locale` cookie / `localStorage` preference.
   - Mark English-only video, Bedtime Audio, and TTS assets with a calm flat `"Audio in English"` badge (`Áudio em inglês` / `Audio en inglés`) when locale is not `en` (hidden in `en`). Use localized Web Speech TTS (`pt-BR` / `es-419`) for Adventure `Hear Story` when not in `en`, falling back gently to calm chimes if unavailable.

6. **Responsive Check & Locked Glossary**
   - `pt-BR` and `es` run 15%–30% longer than English — verify every UI change for zero clipping, wrapping issues, or horizontal overflow on `390×844` and `1280×800` in all 3 locales.
   - Locked glossary (`en` | `pt-BR` | `es`):
     - `Play & Learn` | `Brincar e Aprender` | `Jugar y Aprender`
     - `Hidden Objects` | `Objetos Escondidos` | `Objetos Escondidos`
     - `Coloring Studio` | `Estúdio de Colorir` | `Estudio para Colorear`
     - `Family Quiz` | `Quiz em Família` | `Quiz en Familia`
     - `Adventures` | `Aventuras` | `Aventuras`
     - `Sticker Book` | `Álbum de Figurinhas` | `Álbum de Pegatinas`
     - `Parental Gate` | `Área dos Pais` | `Acceso para Padres`
     - `Kids Safe Mode` | `Modo Seguro Infantil` | `Modo Seguro Infantil`
     - `Erase Colors` | `Apagar Cores` | `Borrar Colores`
     - `Download` | `Baixar` | `Descargar`
     - `Saved` | `Salvo` | `Guardado`
     - `Back to Gallery` | `Voltar à Galeria` | `Volver a la Galería` (narrow mobile Coloring Studio top-bar short label: `Gallery` | `Galeria` | `Galería`)
     - `Undo / Redo` | `Desfazer / Refazer` | `Deshacer / Rehacer`
     - `Hear Story` | `Ouvir História` | `Escuchar Historia`
     - `Start Playing` | `Começar a Jogar` | `Empezar a Jugar`
     - `Family Talk Question` | `Pergunta em Família` | `Pregunta en Familia`
     - `Family Account` | `Conta da Família` | `Cuenta Familiar`

7. **Completion Gate**
   - Every future UI or copy change must pass `tests/Feature/I18nParityTest.php`, `npm run build`, `npm run build:app` (when shared/app files change), and relevant Pest tests, and report `"i18n updated: en / pt-BR / es"` (or explain why purely backend/admin work had no user-facing copy).
