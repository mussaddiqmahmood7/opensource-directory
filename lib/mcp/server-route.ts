import { NextResponse } from 'next/server';
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import {
  checkUrlsExistTool,
  getPendingSubmissionsTool,
  insertTiloBoxListingTool,
  publishTiloBoxListingTool,
  searchTiloboxTool,
  updateStarsAndCommitTool,
  updateSubmissionStatusTool,
  updateTiloBoxListingTool,
} from '@/lib/mcp/handlers';
import {
  CheckUrlsSchema,
  GetPendingSubmissionsSchema,
  InsertListingSchema,
  PublishListingSchema,
  SearchTiloboxSchema,
  UpdateListingSchema,
  UpdateStarsSchema,
  UpdateSubmissionStatusSchema,
} from '@/lib/mcp/schemas';
import {
  corsHeaders,
  isAllowedOrigin,
  MCP_SCOPE_READ,
  MCP_SCOPE_WRITE,
  protectedResourceMetadataUrl,
  validateMcpAuth,
} from '@/lib/mcp/auth';

const readTools = new Set(['check_urls_exist', 'search_tilobox']);

function getMcpServer(scopes: string[]) {
  const server = new McpServer({ name: 'TiloBox MCP', version: '3.0.0' });
  const allows = (tool: string) =>
    scopes.includes(readTools.has(tool) ? MCP_SCOPE_READ : MCP_SCOPE_WRITE);
  const result = (value: unknown) => ({
    content: [{ type: 'text' as const, text: JSON.stringify(value) }],
  });

  if (allows('check_urls_exist'))
    server.tool(
      'check_urls_exist',
      'Check which canonical source URLs already exist in TiloBox.',
      CheckUrlsSchema.shape,
      async (params) =>
        result(
          await checkUrlsExistTool(params as z.infer<typeof CheckUrlsSchema>)
        )
    );
  if (allows('search_tilobox'))
    server.tool(
      'search_tilobox',
      'Search public TiloBox listings by query, category, or tags.',
      SearchTiloboxSchema.shape,
      async (params) =>
        result(
          await searchTiloboxTool(params as z.infer<typeof SearchTiloboxSchema>)
        )
    );
  if (allows('insert_tilobox_listing'))
    server.tool(
      'insert_tilobox_listing',
      'Verify a complete evidence manifest and create a published listing only when every server quality gate passes; publicationMode can retain a passed draft.',
      InsertListingSchema.shape,
      async (params) =>
        result(
          await insertTiloBoxListingTool(
            params as z.infer<typeof InsertListingSchema>
          )
        )
    );
  if (allows('publish_tilobox_listing'))
    server.tool(
      'publish_tilobox_listing',
      'Re-run all evidence, source-overlap, corpus-duplication, repository, release, license, link, and technical-excerpt gates before publishing an existing draft.',
      PublishListingSchema.shape,
      async (params) =>
        result(
          await publishTiloBoxListingTool(
            params as z.infer<typeof PublishListingSchema>
          )
        )
    );
  if (allows('update_tilobox_listing'))
    server.tool(
      'update_tilobox_listing',
      'Improve an existing draft listing by slug; call publish_tilobox_listing with fresh evidence for controlled publication.',
      UpdateListingSchema.shape,
      async (params) =>
        result(
          await updateTiloBoxListingTool(
            params as z.infer<typeof UpdateListingSchema>
          )
        )
    );
  if (allows('update_stars_and_commit'))
    server.tool(
      'update_stars_and_commit',
      'Update verified GitHub stars and last-commit data.',
      UpdateStarsSchema.shape,
      async (params) =>
        result(
          await updateStarsAndCommitTool(
            params as z.infer<typeof UpdateStarsSchema>
          )
        )
    );
  if (allows('get_pending_submissions'))
    server.tool(
      'get_pending_submissions',
      'List community submissions awaiting review.',
      GetPendingSubmissionsSchema.shape,
      async (params) =>
        result(
          await getPendingSubmissionsTool(
            params as z.infer<typeof GetPendingSubmissionsSchema>
          )
        )
    );
  if (allows('update_submission_status'))
    server.tool(
      'update_submission_status',
      'Mark a community submission approved or rejected.',
      UpdateSubmissionStatusSchema.shape,
      async (params) =>
        result(
          await updateSubmissionStatusTool(
            params as z.infer<typeof UpdateSubmissionStatusSchema>
          )
        )
    );

  return server;
}

function unauthorized(request: Request) {
  const headers = new Headers(corsHeaders(request));
  const metadataUrl = protectedResourceMetadataUrl(request);
  headers.set(
    'WWW-Authenticate',
    `Bearer realm="tilobox", resource_metadata="${metadataUrl}"`
  );
  headers.set('Cache-Control', 'no-store');
  console.info('MCP OAuth challenge issued', {
    method: request.method,
    path: new URL(request.url).pathname,
    hasAuthorization: Boolean(request.headers.get('authorization')),
    protocolVersion: request.headers.get('mcp-protocol-version') ?? null,
    metadataUrl,
  });
  return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers });
}

export async function options(request: Request) {
  if (!isAllowedOrigin(request))
    return NextResponse.json({ error: 'origin_forbidden' }, { status: 403 });
  return new NextResponse(null, { status: 204, headers: corsHeaders(request) });
}

export async function handleMcpRequest(request: Request) {
  const origin = request.headers.get('origin');
  let bodyText = '';
  if (request.method === 'POST') {
    try {
      bodyText = await request.clone().text();
    } catch {
      bodyText = '<failed to read body>';
    }
  }

  console.info('MCP Route Hit', {
    method: request.method,
    path: new URL(request.url).pathname,
    origin,
    hasAuthorization: Boolean(request.headers.get('authorization')),
    contentLength: request.headers.get('content-length'),
  });

  if (!isAllowedOrigin(request)) {
    console.warn('MCP request rejected for disallowed browser origin', {
      method: request.method,
      origin,
    });
    return NextResponse.json({ error: 'origin_forbidden' }, { status: 403 });
  }

  let isUnauthenticatedAllowed = false;
  let requestedMethod = '';
  if (request.method === 'POST' && bodyText) {
    try {
      const json = JSON.parse(bodyText);
      requestedMethod = json.method;
      if (
        json.method === 'initialize' ||
        json.method === 'ping' ||
        json.method === 'notifications/initialized' ||
        json.method === 'tools/list' ||
        json.method === 'prompts/list' ||
        json.method === 'resources/list'
      ) {
        isUnauthenticatedAllowed = true;
      }
    } catch {}
  }

  const principal = await validateMcpAuth(request);
  if (!principal && !isUnauthenticatedAllowed) {
    console.warn(
      `Blocking unauthenticated MCP request for method: ${requestedMethod}`
    );
    return unauthorized(request);
  }

  console.info('MCP Auth Succeeded or Bypassed', {
    principalKind: principal?.kind ?? 'unauthenticated',
    scopes: principal?.scopes ?? [],
    methodAllowed: requestedMethod,
  });

  try {
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    // If unauthenticated but allowed (like tools/list), we MUST provide read scope
    // so the server populates the tools to return in the list.
    // Execution (tools/call) is strictly protected above by the 401 block!
    const effectiveScopes = principal?.scopes ?? [MCP_SCOPE_READ];
    const server = getMcpServer(effectiveScopes);
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    const headers = new Headers(response.headers);
    Object.entries(corsHeaders(request)).forEach(([key, value]) =>
      headers.set(key, value)
    );
    headers.set('Cache-Control', 'no-store');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  } catch (error) {
    console.error('MCP request failed', error);
    return NextResponse.json(
      { error: 'internal_server_error' },
      {
        status: 500,
        headers: { ...corsHeaders(request), 'Cache-Control': 'no-store' },
      }
    );
  }
}
