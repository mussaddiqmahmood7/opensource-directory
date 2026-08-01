import { NextResponse } from 'next/server';
import { validateMcpAuth } from '@/lib/mcp/auth';
import {
  insertTiloBoxListingTool,
  updateStarsAndCommitTool,
  checkUrlsExistTool,
  searchTiloboxTool,
  updateTiloBoxListingTool,
  getPendingSubmissionsTool,
  updateSubmissionStatusTool,
} from '@/lib/mcp/handlers';
import {
  InsertListingSchema,
  UpdateStarsSchema,
  CheckUrlsSchema,
  SearchTiloboxSchema,
  UpdateListingSchema,
  GetPendingSubmissionsSchema,
  UpdateSubmissionStatusSchema,
} from '@/lib/mcp/schemas';

export async function GET() {
  // Return the tool manifest and OAuth discovery metadata
  // In production, we construct absolute URLs using the request URL or an env variable.
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.tilobox.com';

  return NextResponse.json({
    protocol: 'mcp',
    version: '1.0',
    name: 'TiloBox MCP',
    description: 'TiloBox open-source directory MCP server',
    authorization: {
      type: 'oauth2',
      authorization_url: `${baseUrl}/api/mcp/oauth/authorize`,
      token_url: `${baseUrl}/api/mcp/oauth/token`,
      scopes: ['write'],
    },
    tools: [
      {
        name: 'insert_tilobox_listing',
        description:
          'Insert a new tool listing into TiloBox. Deduplicates by githubUrl.',
        inputSchema: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            slug: { type: 'string', pattern: '^[a-z0-9-]+$' },
            tagline: { type: 'string', maxLength: 160 },
            quickSummary: { type: 'string', maxLength: 300 },
            githubUrl: { type: 'string', format: 'uri' },
            websiteUrl: { type: 'string', format: 'uri' },
            logoUrl: { type: 'string', format: 'uri' },
            owner: { type: 'string' },
            repo: { type: 'string' },
            category: {
              type: 'string',
              enum: ['Open Source', 'Free SaaS', 'AI Models'],
            },
            license: { type: 'string', default: 'MIT' },
            alternativeTo: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' }, maxItems: 6 },
            tutorialMarkdown: { type: 'string' },
            status: {
              type: 'string',
              enum: ['draft', 'published'],
              default: 'draft',
            },
          },
          required: ['name', 'slug', 'tagline', 'quickSummary', 'category'],
        },
      },
      {
        name: 'update_stars_and_commit',
        description:
          'Update the stars count and last commit date for an existing listing.',
        inputSchema: {
          type: 'object',
          properties: {
            slug: { type: 'string' },
            starsCount: { type: 'number' },
            lastCommitAt: { type: 'string', format: 'date-time' },
          },
          required: ['slug', 'starsCount', 'lastCommitAt'],
        },
      },
      {
        name: 'check_urls_exist',
        description:
          'Check a bulk array of GitHub URLs to see which already exist in the directory. Returns arrays of existing and missing URLs.',
        inputSchema: {
          type: 'object',
          properties: {
            urls: {
              type: 'array',
              items: { type: 'string', format: 'uri' },
              maxItems: 50,
            },
          },
          required: ['urls'],
        },
      },
      {
        name: 'search_tilobox',
        description:
          'Search existing published listings by query, category, or tags to understand what is already available.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string' },
            category: {
              type: 'string',
              enum: ['Open Source', 'Free SaaS', 'AI Models'],
            },
            tags: { type: 'array', items: { type: 'string' } },
            limit: { type: 'number', minimum: 1, maximum: 20, default: 10 },
          },
        },
      },
      {
        name: 'update_tilobox_listing',
        description:
          'Update an existing listing by slug (e.g. to add tutorials or change status).',
        inputSchema: {
          type: 'object',
          properties: {
            slug: { type: 'string' },
            quickSummary: { type: 'string', maxLength: 300 },
            tutorialMarkdown: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' }, maxItems: 6 },
            alternativeTo: { type: 'string' },
            status: { type: 'string', enum: ['draft', 'published'] },
          },
          required: ['slug'],
        },
      },
      {
        name: 'get_pending_submissions',
        description: 'Fetch user submissions that are pending review.',
        inputSchema: {
          type: 'object',
          properties: {
            limit: { type: 'number', minimum: 1, maximum: 50, default: 10 },
          },
        },
      },
      {
        name: 'update_submission_status',
        description: 'Update a user submission status to approved or rejected.',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            status: { type: 'string', enum: ['approved', 'rejected'] },
          },
          required: ['id', 'status'],
        },
      },
    ],
  });
}

export async function POST(request: Request) {
  // Step 1: Validate auth
  if (!validateMcpAuth(request)) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    // Step 2: Parse JSON body
    const body = await request.json();
    const { tool, input } = body;

    if (!tool || !input) {
      return NextResponse.json(
        { success: false, error: 'Missing tool or input' },
        { status: 400 }
      );
    }

    // Step 3 & 4 & 5: Route, validate, execute
    if (tool === 'insert_tilobox_listing') {
      const parsed = InsertListingSchema.safeParse(input);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid input',
            details: parsed.error.format(),
          },
          { status: 400 }
        );
      }
      const result = await insertTiloBoxListingTool(parsed.data);
      return NextResponse.json(result);
    }

    if (tool === 'update_stars_and_commit') {
      const parsed = UpdateStarsSchema.safeParse(input);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid input',
            details: parsed.error.format(),
          },
          { status: 400 }
        );
      }
      const result = await updateStarsAndCommitTool(parsed.data);
      return NextResponse.json(result);
    }

    if (tool === 'check_urls_exist') {
      const parsed = CheckUrlsSchema.safeParse(input);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid input',
            details: parsed.error.format(),
          },
          { status: 400 }
        );
      }
      const result = await checkUrlsExistTool(parsed.data);
      return NextResponse.json(result);
    }

    if (tool === 'search_tilobox') {
      const parsed = SearchTiloboxSchema.safeParse(input);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid input',
            details: parsed.error.format(),
          },
          { status: 400 }
        );
      }
      const result = await searchTiloboxTool(parsed.data);
      return NextResponse.json(result);
    }

    if (tool === 'update_tilobox_listing') {
      const parsed = UpdateListingSchema.safeParse(input);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid input',
            details: parsed.error.format(),
          },
          { status: 400 }
        );
      }
      const result = await updateTiloBoxListingTool(parsed.data);
      return NextResponse.json(result);
    }

    if (tool === 'get_pending_submissions') {
      const parsed = GetPendingSubmissionsSchema.safeParse(input);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid input',
            details: parsed.error.format(),
          },
          { status: 400 }
        );
      }
      const result = await getPendingSubmissionsTool(parsed.data);
      return NextResponse.json(result);
    }

    if (tool === 'update_submission_status') {
      const parsed = UpdateSubmissionStatusSchema.safeParse(input);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid input',
            details: parsed.error.format(),
          },
          { status: 400 }
        );
      }
      const result = await updateSubmissionStatusTool(parsed.data);
      return NextResponse.json(result);
    }

    // Unknown tool
    return NextResponse.json(
      { success: false, error: `Unknown tool: ${tool}` },
      { status: 400 }
    );
  } catch (error) {
    console.error('MCP Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
