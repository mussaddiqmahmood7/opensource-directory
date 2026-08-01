# TiloBox

TiloBox is an open-source software directory and digital discovery platform. It aggregates open-source GitHub repositories, free SaaS tools, developer utilities, self-hosted software, AI models, and design resources into a single, fast, searchable web application.

## Core Features

- **Blazing Fast Performance**: Built on Next.js 14 (App Router) and Tailwind CSS with server-side rendering and static optimization.
- **MCP Server Capabilities**: TiloBox acts as a Model Context Protocol (MCP) server. External AI agents can connect and autonomously add, edit, and curate directory listings via exposed tools.
- **Standard OAuth 2.0 Integration**: Supports seamless connection with platforms like Google Gemini via standard OAuth 2.0 discovery and token exchange flows.
- **Custom Admin Dashboard**: Fully featured protected dashboard for human review, curation, and publishing of submitted tools.
- **Programmatic SEO (pSEO)**: Auto-generated dynamic landing pages, open graph images, canonical URLs, and structured JSON-LD data for every tool.
- **Zero Upload Architecture**: Completely stateless image handling by constructing URLs dynamically from GitHub OpenGraph endpoints and favicon APIs.
- **Redis Caching**: Highly optimized click tracking and trending algorithms buffered through Upstash Redis to eliminate database bottlenecking.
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
   pnpm dlx drizzle-kit push
   ```

4. Run the development server:
   ```bash
   pnpm dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## External AI Agent Configuration

TiloBox is designed to accept tool calls from external AI agents via the MCP protocol.

1. Find the MCP Server endpoint at `/api/mcp`
2. Authenticate using standard OAuth 2.0 Authorization Code flow.
3. Call tools such as `insert_tilobox_listing`, `search_tilobox`, and `update_stars_and_commit`.

For detailed architecture constraints and setup, refer to `docs/PROJECT-DESCRIPTION.md`.

## License

This project is licensed under the MIT License.
