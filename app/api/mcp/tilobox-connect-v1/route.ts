import { handleMcpRequest, options } from '@/lib/mcp/server-route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = handleMcpRequest;
export const POST = handleMcpRequest;
export const OPTIONS = options;
