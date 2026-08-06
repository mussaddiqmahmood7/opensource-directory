import { NextResponse } from 'next/server';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import {
  canonicalMcpResource,
  isAllowedMcpOrigin,
  MCP_SCOPE,
  mcpCorsHeaders,
  validateMcpAuth,
} from '@/lib/mcp/auth';
import {
  checkUrlsExistTool,
  getPendingSubmissionsTool,
  insertTiloBoxListingTool,
  searchTiloboxTool,
  updateStarsAndCommitTool,
  updateSubmissionStatusTool,
  updateTiloBoxListingTool,
} from '@/lib/mcp/handlers';
import {
  CheckUrlsSchema,
  GetPendingSubmissionsSchema,
  InsertListingSchema,
  SearchTiloboxSchema,
  UpdateListingSchema,
  UpdateStarsSchema,
  UpdateSubmissionStatusSchema,
} from '@/lib/mcp/schemas';

function formatResponse(result: unknown) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(result) }],
    structuredContent:
      typeof result === 'object' && result !== null
        ? (result as Record<string, unknown>)
        : undefined,
  };
}

function publicMcpInfo(request: Request) {
  const origin = new URL(request.url).origin;
  const resource = `${origin}/api/mcp`;

  return NextResponse.json(
    {
      name: 'TiloBox MCP',
      version: '1.1.0',
      transport: 'streamable-http',
      resource,
      authorization: {
        type: 'bearer-or-oauth',
        serviceToken: 'Send Authorization: Bearer <MCP_SECRET>.',
        oauthProtectedResource: `${origin}/.well-known/oauth-protected-resource`,
        oauthAuthorizationServer: `${origin}/.well-known/oauth-authorization-server`,
        scope: MCP_SCOPE,
      },
      tools: [
        'check_urls_exist',
        'insert_tilobox_listing',
        'search_tilobox',
        'update_tilobox_listing',
        'update_stars_and_commit',
        'get_pending_submissions',
        'update_submission_status',
      ],
      note: 'Tool discovery and tool calls require an authenticated MCP request. This public response is only connection metadata.',
    },
    { headers: mcpCorsHeaders(request) }
  );
}

function getMcpServer() {
  const server = new McpServer({ name: 'TiloBox MCP', version: '1.1.0' });

  server.registerTool(
    'insert_tilobox_listing',
    {
      title: 'Insert researched TiloBox listing',
      description:
        'Create one fact-checked draft listing after checking duplicates and researching the official repository, project website, license, setup instructions, and practical use cases. Shallow or incomplete tutorials are rejected. This tool never publishes directly.',
      inputSchema: InsertListingSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
      },
    },
    async (params) => formatResponse(await insertTiloBoxListingTool(params))
  );

  server.registerTool(
    'update_stars_and_commit',
    {
      title: 'Update GitHub metrics',
      description:
        'Refresh verified GitHub stars and the latest commit timestamp for one existing listing while preserving the previous star snapshot.',
      inputSchema: UpdateStarsSchema,
      annotations: { readOnlyHint: false, idempotentHint: true },
    },
    async (params) => formatResponse(await updateStarsAndCommitTool(params))
  );

  server.registerTool(
    'check_urls_exist',
    {
      title: 'Check listing URLs',
      description:
        'Bulk-check canonical GitHub or website URLs before doing content research. Always call this before insert_tilobox_listing.',
      inputSchema: CheckUrlsSchema,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async (params) => formatResponse(await checkUrlsExistTool(params))
  );

  server.registerTool(
    'search_tilobox',
    {
      title: 'Search TiloBox',
      description:
        'Search published listings by text, functional category, or tags to avoid duplication and understand existing directory coverage.',
      inputSchema: SearchTiloboxSchema,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async (params) => formatResponse(await searchTiloboxTool(params))
  );

  server.registerTool(
    'update_tilobox_listing',
    {
      title: 'Improve a draft listing',
      description:
        'Improve factual summary, tutorial, tags, or alternative metadata for an existing listing. Content must meet the same research and tutorial rubric as insertion; publishing remains an admin action.',
      inputSchema: UpdateListingSchema,
      annotations: { readOnlyHint: false, idempotentHint: true },
    },
    async (params) => formatResponse(await updateTiloBoxListingTool(params))
  );

  server.registerTool(
    'get_pending_submissions',
    {
      title: 'Get pending submissions',
      description: 'Fetch community submissions awaiting research and review.',
      inputSchema: GetPendingSubmissionsSchema,
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async (params) => formatResponse(await getPendingSubmissionsTool(params))
  );

  server.registerTool(
    'update_submission_status',
    {
      title: 'Resolve submission',
      description:
        'Mark a processed community submission approved or rejected so it is not processed twice.',
      inputSchema: UpdateSubmissionStatusSchema,
      annotations: { readOnlyHint: false, idempotentHint: true },
    },
    async (params) => formatResponse(await updateSubmissionStatusTool(params))
  );

  return server;
}

function forbidden(request: Request) {
  return NextResponse.json(
    {
      jsonrpc: '2.0',
      error: {
        code: -32000,
        message: 'Forbidden origin',
        origin: request.headers.get('origin'),
      },
      id: null,
    },
    { status: 403, headers: mcpCorsHeaders(request) }
  );
}

export async function OPTIONS(request: Request) {
  if (!isAllowedMcpOrigin(request)) return forbidden(request);
  return new NextResponse(null, {
    status: 204,
    headers: mcpCorsHeaders(request),
  });
}

async function handle(request: Request) {
  if (!isAllowedMcpOrigin(request)) return forbidden(request);
  let authenticated = false;
  try {
    authenticated = await validateMcpAuth(request);
  } catch (error) {
    console.error('MCP auth validation failed', error);
  }

  if (!authenticated) {
    if (request.method === 'GET' || request.method === 'HEAD')
      return publicMcpInfo(request);

    let reqId = null;
    if (request.method === 'POST') {
      try {
        const body = await request.clone().json();
        if (body && typeof body === 'object' && 'id' in body) reqId = body.id;
      } catch {
        // ignore errors
      }
    }

    const resourceMetadata = `${new URL(request.url).origin}/.well-known/oauth-protected-resource`;
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        error: { code: -32000, message: 'Unauthorized' },
        id: reqId,
      },
      {
        status: 401,
        headers: {
          ...mcpCorsHeaders(request),
          'mcp-protocol-version': '1.1.0',
          'MCP-Resource': canonicalMcpResource(request),
          'WWW-Authenticate': `Bearer realm="TiloBox", resource_metadata="${resourceMetadata}", scope="${MCP_SCOPE}"`,
        },
      }
    );
  }

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });
  try {
    const server = getMcpServer();
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    const headers = new Headers(response.headers);
    Object.entries(mcpCorsHeaders(request)).forEach(([key, value]) =>
      headers.set(key, value)
    );
    headers.set('MCP-Resource', canonicalMcpResource(request));
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  } catch (error) {
    console.error('MCP request failed', error);
    return NextResponse.json(
      { success: false, error: 'Internal Server Error' },
      { status: 500, headers: mcpCorsHeaders(request) }
    );
  }
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
