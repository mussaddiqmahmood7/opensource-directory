# Module: Submissions

This documentation covers the user submission feature, including the public form and API endpoint.

_(No file documented here should exceed 300 lines)._

---

### app/submit/page.tsx

- **Path:** `app/submit/page.tsx`
- **Purpose:** Client component that renders a public tool submission form. Captures tool name, GitHub URL, Website URL, Logo URL, Submitted By (email), and an optional note. Integrates Cloudflare Turnstile for bot protection.
- **Uses:** `@cloudflare/turnstile-react`, `lucide-react`, `app/api/v1/submit/route.ts`
- **Used By:** Next.js routing (`/submit`)
- **Notes:** Must contain Cloudflare Turnstile validation to prevent spam. At least one of GitHub URL or Website URL must be provided.

---

### app/api/v1/submit/route.ts

- **Path:** `app/api/v1/submit/route.ts`
- **Purpose:** POST endpoint that validates the submission payload using Zod, verifies the Turnstile token with Cloudflare, applies IP rate limiting via Upstash Redis (5 requests per hour), and inserts the draft submission into the `submissions` table in Postgres.
- **Uses:** `zod`, `@upstash/ratelimit`, `lib/redis.ts`, `db/schema.ts`, `db/index.ts`
- **Used By:** `app/submit/page.tsx`
- **Notes:** Origin check ensures the request comes from tilobox.com or localhost. Rate limits are applied per IP. Turnstile verification is skipped in local development if `TURNSTILE_SECRET_KEY` is not set.
