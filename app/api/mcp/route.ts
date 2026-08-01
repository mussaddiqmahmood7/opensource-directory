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

export async function POST(req: Request) {
  // Step 1: Validate auth (remains the same)
  if (!validateMcpAuth(req)) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  // Step 2: Use the official Streamable HTTP Transport for JSON-RPC 2.0
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless mode for serverless/API routes
  });

  await server.connect(transport);
  return transport.handleRequest(req);
}
