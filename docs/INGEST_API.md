# Internal ingest API (Sprint 4)

Bots use this API to deliver content as **drafts only**. Nothing ingested is published, emailed, or sent to the newsletter list. Jonas publishes from `/admin` with a manual click.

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
| `ingest:episodes` | `POST /episodes` (also allows `ingest:stories` when only episodes is needed for distribution — stories use `ingest:stories` or `ingest:episodes`) |
| `ingest:stories` | `POST /stories` |
| `ingest:assets` | `POST /episodes/{slug}/assets` |
| `ingest:printables` | `POST /printables` |
| `ingest:books` | `POST /books` |
| `ingest:audio` | `POST /audio` (alias token ability: `ingest:podcast`) |
| `ingest:copy` | `POST /lead-magnets`, `POST /email-copies` |
| `ingest:links` | `POST /links` |

Rate limit: 60 requests per minute per token (configurable via `INGEST_RATE_LIMIT_PER_MINUTE`).

## Endpoints

### Episodes

```bash
curl -sS -X POST "$BASE/episodes" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: episode-noah-1" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "noahs-ark",
    "title": "Noah'\''s Ark",
    "youtube_id": "dQw4w9WgXcQ",
    "summary": "A calm retelling for ages 3 to 8.",
    "status": "published"
  }'
```

`status: published` in the payload is ignored; the row is always stored as `draft` with `published_at` null.

### Stories

```bash
curl -sS -X POST "$BASE/stories" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: story-noah-1" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "noahs-ark-story",
    "title": "Noah'\''s Ark",
    "series_slug": "genesis",
    "body": "Long form text..."
  }'
```

### Printables (`printables/site.json` shape)

Etsy & Printables Specialist sends this JSON shape (from `printables/site.json`):

```json
{
  "title": "Noah Coloring Pages",
  "slug": "noah-coloring-pages",
  "summary": "Calm coloring sheets for Noah's ark, ages 3 to 8.",
  "age_range": "Ages 3 to 8",
  "verse": "God kept Noah and everyone in the boat safe.",
  "access": "free",
  "files": [
    {
      "label": "Noah ark scene",
      "sort": 0,
      "reference": {
        "mime": "application/pdf",
        "size_bytes": 245760,
        "storage_path": "ingest/2026/12/noah-ark.pdf",
        "checksum": "sha256:..."
      }
    }
  ]
}
```

- `access` must be `free`, `member`, or `paid`.
- `verse` is stored as NIrV `verse_text`.
- Files: multipart field `files[n][file]` **or** a `reference` object pointing at a path already on the **private** disk (`local`).
- Allowed MIME types: PDF, MP3, JPEG, PNG, WebP, GIF. Max size default 50 MB (`INGEST_MAX_UPLOAD_BYTES`).

```bash
curl -sS -X POST "$BASE/printables" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: printable-noah-1" \
  -H "Content-Type: application/json" \
  --data-binary @printables/site.json
```

### Books (KDP outbound)

```bash
curl -sS -X POST "$BASE/books" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: book-1" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "noahs-ark-book",
    "title": "Noah'\''s Ark",
    "external_url": "https://www.amazon.com/dp/example"
  }'
```

### Podcast / audio

```bash
curl -sS -X POST "$BASE/audio" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: audio-1" \
  -F "slug=noahs-ark-podcast" \
  -F "title=Noah'\''s Ark (podcast)" \
  -F "file=@episode.mp3"
```

### Lead magnet and welcome email copy (`ingest:copy`)

```bash
curl -sS -X POST "$BASE/lead-magnets" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: lm-free-pack-1" \
  -H "Content-Type: application/json" \
  -d '{"slug":"free-pack","title":"Free printable pack","summary":"..."}'

curl -sS -X POST "$BASE/email-copies" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: welcome-1" \
  -H "Content-Type: application/json" \
  -d '{"slug":"welcome_1","subject":"Welcome","body":"..."}'
```

No mail is sent when email copy is ingested.

### Link in bio links

```bash
curl -sS -X POST "$BASE/links" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: link-yt-1" \
  -H "Content-Type: application/json" \
  -d '{"label":"YouTube","url":"https://www.youtube.com/@TheLightOfTheWorldGospel","sort":0}'
```

### Episode assets

```bash
curl -sS -X POST "$BASE/episodes/noahs-ark/assets" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: asset-thumb-1" \
  -F "file=@thumbnail.webp" \
  -F "visibility=public"
```

## Published content

If a record is already **published**, ingest returns **409 Conflict** and does not change live fields. Unpublish in admin first, or ingest under a new slug.

## Errors

| Code | Meaning |
|------|---------|
| 401 | Missing or invalid bearer token |
| 403 | Valid token but wrong user type or missing ability |
| 409 | Idempotency conflict or published record |
| 422 | Validation failed (JSON body) |
| 429 | Rate limit |

## Logging

Each accepted write creates an `ingest_logs` row: token id, ability, endpoint, idempotency key, payload hash, sanitized payload summary, response summary, created model, and IP. Secrets and file bytes are not stored.