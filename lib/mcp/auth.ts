/* eslint-disable no-console */
export function validateMcpAuth(request: Request): boolean {
  console.log('[MCP Auth] Validating authentication for request:', request.url);

  const mcpSecret = process.env.MCP_SECRET;
  if (!mcpSecret) {
    console.error('[MCP Auth] MCP_SECRET is not set in environment variables!');
    return false;
  }

  // 1. Check Authorization header
  const authHeader = request.headers.get('Authorization');
  if (authHeader) {
    console.log(
      '[MCP Auth] Found Authorization header (length:',
      authHeader.length,
      ')'
    );
    if (authHeader === `Bearer ${mcpSecret}`) {
      console.log('[MCP Auth] Authorization header matched MCP_SECRET.');
      return true;
    } else {
      console.log(
        '[MCP Auth] Authorization header provided but did NOT match MCP_SECRET.'
      );
    }
  } else {
    console.log('[MCP Auth] No Authorization header found.');
  }

  // 2. Check token query parameter (useful for Gemini Web App connecting via URL)
  try {
    const url = new URL(request.url);
    const token = url.searchParams.get('token');
    if (token) {
      console.log(
        '[MCP Auth] Found token query parameter (length:',
        token.length,
        ')'
      );
      if (token === mcpSecret) {
        console.log('[MCP Auth] Token query parameter matched MCP_SECRET.');
        return true;
      } else {
        console.log(
          '[MCP Auth] Token query parameter provided but did NOT match MCP_SECRET.'
        );
      }
    } else {
      console.log('[MCP Auth] No token query parameter found.');
    }
  } catch (e) {
    console.error('[MCP Auth] Error parsing request URL for MCP auth', e);
  }

  console.log('[MCP Auth] Authentication failed - no valid secret provided.');
  return false;
}
