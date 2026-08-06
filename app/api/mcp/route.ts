/* eslint-disable no-console */
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { validateMcpAuth } from '@/lib/mcp/auth';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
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

function getMcpServer() {
  const server = new McpServer({
    name: 'TiloBox MCP',
    version: '1.0.0',
  });

  // Helper to format MCP tool response
  const formatResponse = (result: unknown) => ({
    content: [{ type: 'text' as const, text: JSON.stringify(result) }],
  });

  // Register tools
  server.tool(
    'insert_tilobox_listing',
    'Insert a new tool listing into TiloBox. Deduplicates by githubUrl.',
    InsertListingSchema.shape,
    async (params) => {
      const result = await insertTiloBoxListingTool(
        params as z.infer<typeof InsertListingSchema>
      );
      return formatResponse(result);
    }
  );

  server.tool(
    'update_stars_and_commit',
    'Update the stars count and last commit date for an existing listing.',
    UpdateStarsSchema.shape,
    async (params) => {
      const result = await updateStarsAndCommitTool(
        params as z.infer<typeof UpdateStarsSchema>
      );
      return formatResponse(result);
    }
  );

  server.tool(
    'check_urls_exist',
    'Check a bulk array of GitHub URLs to see which already exist in the directory. Returns arrays of existing and missing URLs.',
    CheckUrlsSchema.shape,
    async (params) => {
      const result = await checkUrlsExistTool(
        params as z.infer<typeof CheckUrlsSchema>
      );
      return formatResponse(result);
    }
  );

  server.tool(
    'search_tilobox',
    'Search existing published listings by query, category, or tags to understand what is already available.',
    SearchTiloboxSchema.shape,
    async (params) => {
      const result = await searchTiloboxTool(
        params as z.infer<typeof SearchTiloboxSchema>
      );
      return formatResponse(result);
    }
  );

  server.tool(
    'update_tilobox_listing',
    'Update an existing listing by slug (e.g. to add tutorials or change status).',
    UpdateListingSchema.shape,
    async (params) => {
      const result = await updateTiloBoxListingTool(
        params as z.infer<typeof UpdateListingSchema>
      );
      return formatResponse(result);
    }
  );

  server.tool(
    'get_pending_submissions',
    'Fetch user submissions that are pending review.',
    GetPendingSubmissionsSchema.shape,
    async (params) => {
      const result = await getPendingSubmissionsTool(
        params as z.infer<typeof GetPendingSubmissionsSchema>
      );
      return formatResponse(result);
    }
  );

  server.tool(
    'update_submission_status',
    'Update a user submission status to approved or rejected.',
    UpdateSubmissionStatusSchema.shape,
    async (params) => {
      const result = await updateSubmissionStatusTool(
        params as z.infer<typeof UpdateSubmissionStatusSchema>
      );
      return formatResponse(result);
    }
  );

  return server;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Authorization, x-api-key, mcp-protocol-version',
  'Access-Control-Expose-Headers': 'mcp-session-id',
};

export async function OPTIONS(req: Request) {
  console.log('[MCP OPTIONS] Received preflight request:', req.url);
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

function publicMcpInfo(request: Request) {
  const origin = new URL(request.url).origin;
  // Resource MUST match the exact URI in .well-known/oauth-protected-resource
  const resource = origin;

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
        scope: 'write',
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
    { headers: corsHeaders }
  );
}

async function handle(req: Request) {
  console.log(`[MCP ${req.method}] Request received:`, req.url);

  // Step 1: Validate auth
  const authPassed = validateMcpAuth(req);
  console.log(`[MCP ${req.method}] Auth validation passed:`, authPassed);

  if (!authPassed) {
    console.log(`[MCP ${req.method}] Rejecting request - Unauthorized`);

    // Gemini Custom App MCP discovery explicitly uses GET and HEAD requests.
    // It expects a 200 OK JSON response containing the OAuth endpoints.
    if (req.method === 'GET' || req.method === 'HEAD') {
      return publicMcpInfo(req);
    }

    // Add WWW-Authenticate so standard OAuth clients know to trigger the OAuth flow
    const authHeaders = new Headers(corsHeaders);
    authHeaders.set('WWW-Authenticate', `Bearer realm="mcp", scope="write"`);

    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      {
        status: 401,
        headers: authHeaders,
      }
    );
  }

  // Step 2: Use the official Streamable HTTP Transport for JSON-RPC 2.0
  console.log(
    `[MCP ${req.method}] Initializing WebStandardStreamableHTTPServerTransport`
  );
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless mode for serverless/API routes
  });

  try {
    const server = getMcpServer();
    await server.connect(transport);
    console.log(
      `[MCP ${req.method}] Server connected to transport, delegating request handling`
    );
    const response = await transport.handleRequest(req);

    // Add CORS headers to the transport response
    const newHeaders = new Headers(response.headers);
    Object.entries(corsHeaders).forEach(([key, value]) => {
      newHeaders.set(key, value);
    });

    console.log(
      `[MCP ${req.method}] Request processed successfully with status:`,
      response.status
    );
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    });
  } catch (error) {
    console.error(`[MCP ${req.method}] Error handling request:`, error);
    return NextResponse.json(
      { success: false, error: 'Internal Server Error' },
      { status: 500, headers: corsHeaders }
    );
  }
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
