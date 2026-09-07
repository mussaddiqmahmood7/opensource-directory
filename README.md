<p align="center">
  <img src="public/banner.png" alt="TiloBox — Open-Source Discovery Engine & Directory" width="100%" style="border-radius: 12px; margin-bottom: 16px;" />
</p>

<p align="center">
  <strong>The Open-Source Software Discovery & Directory Platform</strong><br />
  Evidence-Gated Listings • MCP Streamable HTTP • Curated Setup Guides • Programmatic SEO
</p>

<p align="center">
  <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-16_App_Router-black?style=flat-square&logo=next.js" alt="Next.js 16" /></a>
  <a href="https://supabase.com"><img src="https://img.shields.io/badge/Database-Supabase_PostgreSQL-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" /></a>
  <a href="https://orm.drizzle.team"><img src="https://img.shields.io/badge/ORM-Drizzle-C5F74F?style=flat-square&logo=drizzle&logoColor=black" alt="Drizzle" /></a>
  <a href="https://modelcontextprotocol.io"><img src="https://img.shields.io/badge/Protocol-MCP_Streamable_HTTP-0ea5e9?style=flat-square" alt="MCP Protocol" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-gray.svg?style=flat-square" alt="MIT License" /></a>
</p>

---

# TiloBox

TiloBox is an open-source software directory and digital discovery platform. It aggregates open-source GitHub repositories, free SaaS tools, developer utilities, self-hosted software, AI models, and design resources into a single, fast, searchable web application.

## Core Features

- **Blazing Fast Performance**: Built on Next.js 16 (App Router) and Tailwind CSS with server-side rendering and static optimization.
- **MCP Server Capabilities**: External AI agents can research and create reviewable draft listings through seven typed tools. Tutorial and use-case quality is validated before a write is accepted.
- **Standard OAuth 2.0 Integration**: Supports seamless connection with platforms like Google Gemini via standard OAuth 2.0 discovery and token exchange flows.
- **Custom Admin Dashboard**: Fully featured protected dashboard for human review, curation, and publishing of submitted tools.
- **Programmatic SEO (pSEO)**: Auto-generated dynamic landing pages, open graph images, canonical URLs, and structured JSON-LD data for every tool.
- **Zero Upload Architecture**: Completely stateless image handling by constructing URLs dynamically from GitHub OpenGraph endpoints and favicon APIs.
- **Directory Rankings**: Separate top-five groups for functional categories, licenses, alternative targets, repository stars, deduplicated visits, and real star-delta trends.
- **Redis Caching**: Daily deduplicated visit tracking and OAuth credentials are buffered through Upstash Redis.
- **Public Submissions**: Built-in public submission flow protected by Cloudflare Turnstile bot protection.

## Technology Stack

- **Framework**: Next.js (App Router)
- **Database & Auth**: Supabase (PostgreSQL)
- **ORM**: Drizzle ORM
- **Caching & Rate Limiting**: Upstash Redis
- **Styling**: Tailwind CSS v4 & Shadcn/ui

## Getting Started

1. Clone the repository and install dependencies:

   ```bash
   pnpm install
   ```

2. Duplicate `.env.example` to `.env.local` and fill in your credentials:
   - Supabase URL and Keys
   - Upstash Redis credentials
   - MCP Secret and OAuth keys
   - Cloudflare Turnstile keys

3. Initialize the database schema:

   ```bash
   pnpm db:migrate
   ```

4. Run the development server:
   ```bash
   pnpm dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## External AI Agent Configuration

TiloBox is designed to accept tool calls from external AI agents via the MCP protocol.

1. Connect to the MCP Server endpoint at `/api/mcp/tilobox-connect-v1`
2. Authenticate with a bearer service secret or the OAuth Authorization Code flow with S256 PKCE.
3. Check for duplicates, research official sources, and call `insert_tilobox_listing` with one complete Markdown tutorial. Inserts always remain drafts until admin review.

For detailed architecture constraints and setup, refer to `docs/PROJECT-DESCRIPTION.md`.

## License

This project is licensed under the MIT License.
