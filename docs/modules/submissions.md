# Module: Submissions

### app/submit/page.tsx

- **Path:** `app/submit/page.tsx`
- **Purpose:** Renders the premium public tool submission flow, validates that at least one source URL exists, manages Turnstile, and posts submissions for review.
- **Uses:** React state, `@marsidev/react-turnstile`, `components/ui/button.tsx`, `components/ui/container.tsx`, `app/api/v1/submit/route.ts`, `lucide-react`
- **Used By:** Next.js routing (`/submit`), homepage and navigation submission links
- **Notes:** Uses a flexible-width Turnstile widget, mobile-safe fields, accessible errors, and a dedicated success state.

### app/api/v1/submit/route.ts

- **Path:** `app/api/v1/submit/route.ts`
- **Purpose:** Validates submission payloads, verifies Turnstile, rate limits by IP, normalizes GitHub URLs, and inserts pending submissions.
- **Uses:** `zod`, `@upstash/ratelimit`, `lib/redis.ts`, `db/schema.ts`, `db/index.ts`
- **Used By:** `app/submit/page.tsx`
- **Notes:** Requires either a GitHub or website URL and uses source URL conflict handling to avoid duplicates.
