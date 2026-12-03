# Internal ingest API (Sprint 4)

Bots use this API to deliver content as **drafts only** (or **pending revisions** when updating already-published rows). Nothing ingested is published, emailed, or sent to the newsletter list. Jonas publishes from `/admin` with a manual click.

Base URL (production): `https://thelightoftheworldgospel.com/api/v1/ingest`

## Authentication

1. On the server (Hostinger), issue a token with the PHP 8.3 binary:

```bash
/opt/alt/php83/usr/bin/php artisan lotw:ingest-token distribution-coordinator \
  --abilities=ingest:episodes,ingest:stories,ingest:printables
```

2. Send `Authorization: Bearer <token>` on every request.
3. Send a unique `Idempotency-Key` header on every write. Repeating the same key and body returns the original JSON with `X-Ingest-Idempotent-Replay: true`. The same key with a different body returns `409`.

Revoke:

```bash
/opt/alt/php83/usr/bin/php artisan lotw:ingest-revoke-token {tokenId}
# or revoke all tokens for a service user:
/opt/alt/php83/usr/bin/php artisan lotw:ingest-revoke-token 0 --service=distribution-coordinator
```

Tokens belong to dedicated **ingest service users** (`*@ingest.internal.lotw`), never to admin accounts.

## Abilities

| Ability | Endpoints |
|---------|-----------|
| `ingest:episodes` | `POST /episodes` (`ingest:stories` also accepted for stories when only episodes is granted) |
| `ingest:stories` | `POST /stories` |
| `ingest:assets` | `POST /episodes/{slug}/assets` |
| `ingest:printables` | `POST /printables`, `POST /printables/{slug}/files`, `POST /printables/{slug}/previews` |
| `ingest:books` | `POST /books` |
| `ingest:audio` | `POST /audio` (alias token ability: `ingest:podcast`) |
| `ingest:copy` | `POST /lead-magnets`, `POST /email-copies` |
| `ingest:links` | `POST /links` |

Rate limit: 60 requests per minute per token (`INGEST_RATE_LIMIT_PER_MINUTE`).

## Episodes and published content

New rows are always stored as **draft**. If the target episode (or story, printable, book, etc.) is already **published**, ingest returns **202 Accepted** with a `revision_id`. Live fields stay unchanged until Jonas clicks **Apply** on the admin episode edit page (or discards). Applying keeps the episode published and sends no email.

Distribution Coordinator should send text fields (`summary`, `story_text`, `verse_text`, `prayer`, `parent_questions`, SEO, and related) for existing YouTube episodes this way.

### Episodes

```bash
curl -sS -X POST "$BASE/episodes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: episode-05-texts" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "05-josephs-dream",
    "title": "Joseph'\''s Dream",
    "summary": "Coordinator summary...",
    "story_text": "Full story text..."
  }'
```

## Printables — two steps

Etsy & Printables Specialist sends a `*.site.json` file shaped like production samples (see `tests/fixtures/05-josephs-dream.site.json`).

### Step 1: metadata and file placeholders

```bash
curl -sS -X POST "$BASE/printables" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: printable-05-json" \
  -H "Content-Type: application/json" \
  --data-binary @05-josephs-dream.site.json
```

The payload may include extra keys (`type`, `access_note`, `youtube_url`, `passage`, `episode`, and similar); unknown keys are ignored.

Important fields:

- `verse` is an object: `{ "text", "reference", "version", "notice" }` (NIrV notice stored on the row).
- `access`: `free`, `member`, `members` (normalized to `member`), or `paid`.
- `age_range`: e.g. `"3-8"`.
- `episode`: episode number; `youtube_url` links the printable to an episode when found.
- `files[]`: `{ "path", "name", "kind", "pages" }` — `path` is on the **bot's machine** (stored for reference only). Placeholder rows are created with `media_asset_id` null.

### Step 2: upload each PDF

One request per file, matched by `name` from step 1:

```bash
curl -sS -X POST "$BASE/printables/05-josephs-dream/files" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: printable-05-file-activity" \
  -F "name=Episode_05_Activity_Pack_Site.pdf" \
  -F "file=@/path/on/bot/Episode_05_Activity_Pack_Site.pdf"
```

Repeat for each entry in `files[]`. PDFs are always stored on the **private** disk.

### Step 3: preview images (public disk)

```bash
curl -sS -X POST "$BASE/printables/05-josephs-dream/previews" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: printable-05-preview-1" \
  -F "file=@/path/on/bot/page-1.jpg"
```

Preview images are resized to WebP (max width 1200) under `printables/previews/` on the **public** disk. Max 6 previews per printable. The printable row stays **draft** until Jonas publishes in admin.

### Example `site.json` excerpt

```json
{
  "title": "Joseph's Dream",
  "slug": "05-josephs-dream",
  "episode": 5,
  "summary": "...",
  "age_range": "3-8",
  "verse": {
    "text": "The virgin is going to have a baby...",
    "reference": "Matthew 1:23",
    "version": "NIrV",
    "notice": "Scripture taken from the Holy Bible, New International Reader's Version®..."
  },
  "type": "activity_pack",
  "access": "members",
  "files": [
    {
      "path": "/workspace/.../Episode_05_Activity_Pack_Site.pdf",
      "name": "Episode_05_Activity_Pack_Site.pdf",
      "kind": "activity_pack",
      "pages": 8
    }
  ],
  "youtube_url": "https://youtu.be/KRICBime4Kw",
  "passage": "Matthew 1:18-25"
}
```

## Files and visibility

- **Only images** may use the public disk (`visibility=public` on episode assets).
- **PDF and MP3** are always forced to the private disk, regardless of `visibility` in the request.
- Printable and lead-magnet files are always private.

Allowed MIME types: PDF, MP3, JPEG, PNG, WebP, GIF. Max upload default 50 MB (`INGEST_MAX_UPLOAD_BYTES`).

## Other endpoints

### Stories, books, audio, copy

Same auth and idempotency rules. See the previous sprint routes under `/api/v1/ingest/stories`, `/books`, `/audio`, `/lead-magnets`, `/email-copies`.

### Link in bio

```bash
curl -sS -X POST "$BASE/links" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: link-youtube" \
  -H "Content-Type: application/json" \
  -d '{
    "label": "YouTube",
    "url": "https://www.youtube.com/@TheLightOfTheWorldGospel",
    "external_id": "youtube-bio",
    "sort": 0
  }'
```

- URLs must start with `https://`.
- Rows are saved with `is_active: false` (Jonas enables in admin).
- Upsert by `external_id` when provided.

## Errors

| Code | Meaning |
|------|---------|
| 401 | Missing or invalid bearer token |
| 403 | Wrong user type or missing ability |
| 202 | Published target — pending revision created |
| 409 | Idempotency conflict |
| 422 | Validation failed |
| 429 | Rate limit |

## Logging

Each accepted write creates an `ingest_logs` row (token, ability, endpoint, idempotency key, payload hash, sanitized summary, response, subject, IP). Secrets and file bytes are not stored.