# The Light of the World, The Gospel Animated (official website)

Sprint 1 scaffold for the public site: Laravel, Inertia.js, React, Tailwind, and Vite. The source of truth for scope and future sprints is [docs/SPEC.md](docs/SPEC.md).

## Requirements

- PHP 8.3 with extensions: mbstring, xml, curl, zip, bcmath, intl, pdo_mysql (or pdo_sqlite for local-only)
- Composer 2
- Node.js 20+ and npm
- MySQL 8 (production and typical local). Automated tests use SQLite in memory.

## Linux setup

```bash
git clone https://github.com/jonaszanini/TheLightOfTheWorldGospel.git
cd TheLightOfTheWorldGospel
cp .env.example .env
composer install
php artisan key:generate
# Create the MySQL database, then set DB_* in .env
php artisan migrate
npm install --legacy-peer-deps
npm run build
php artisan serve
```

Visit `http://127.0.0.1:8000`.

## Windows setup (XAMPP)

1. Install [XAMPP](https://www.apachefriends.org/) with PHP 8.3, start Apache and MySQL from the XAMPP Control Panel.
2. Install [Composer](https://getcomposer.org/download/) and [Node.js](https://nodejs.org/) (LTS).
3. Clone this repository into a folder under your XAMPP `htdocs` directory or any path you prefer (avoid hard coding drive letters in the project).
4. In a terminal, from the project root:

```bat
copy .env.example .env
composer install
php artisan key:generate
```

5. Create an empty MySQL database (for example `light_of_the_world`) using phpMyAdmin at `http://localhost/phpmyadmin`.
6. Edit `.env` with your MySQL credentials (`DB_HOST=127.0.0.1`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`).
7. Run migrations, install front end dependencies, and build assets:

```bat
php artisan migrate
npm install --legacy-peer-deps
npm run build
php artisan serve
```

Optional: point Apache's document root at the project's `public` directory for a persistent local URL instead of `artisan serve`.

## Development

```bash
composer run dev
```

Runs the PHP server, queue listener, log tail, and Vite dev server together (see `composer.json`).

## Tests and quality

```bash
vendor/bin/pint
php artisan test
npm run build
```

CI runs the same steps on every push and pull request. Deploy to Hostinger runs on `main` after tests pass and only when `HOSTINGER_*` and `PHP_BINARY` secrets are configured (see SPEC).

## Membership pricing (approved CAD, test mode checkout)

Display amounts live in `config/membership.php` (**CAD $7.00/month**, **CAD $59.00/year**, **7-day trial**). Stripe still uses price IDs from `.env` only. USD price IDs are optional until Jonas sets US pricing.

Set `SUBSCRIPTIONS_LIVE=true` only when checkout should open. While `false`, `/join` shows plans plus a waitlist form (parental gate) that emails the free coloring pack when `RESEND_API_KEY` is set (`MAIL_MAILER=resend`). Default mailer stays `log`.

## Stripe (test mode)

Membership billing uses Laravel Cashier with Stripe **test mode only**. The app refuses to boot if `STRIPE_SECRET` starts with `sk_live_`. Set these in `.env` (never commit values):

- `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRICE_MONTHLY_CAD`, `STRIPE_PRICE_YEARLY_CAD`, `STRIPE_PRICE_MONTHLY_USD`, `STRIPE_PRICE_YEARLY_USD`

Until price IDs exist, checkout stays disabled even if `SUBSCRIPTIONS_LIVE=true`. Do not create Stripe products in code.

## Hostinger and queues

Shared hosting has `exec()` disabled; run CLI with `/opt/alt/php83/usr/bin/php artisan …`. Default `QUEUE_CONNECTION=sync` so no queue worker is required. Auth notifications and mail use the `log` mailer locally until Jonas approves a production mail provider.

## Security

Never commit `.env` or secrets. Copy `.env.example` to `.env` locally and configure production values only on the server.