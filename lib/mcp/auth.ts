export function validateMcpAuth(request: Request): boolean {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader) return false;

  const mcpSecret = process.env.MCP_SECRET;
  if (!mcpSecret) {
    console.error('MCP_SECRET is not set in environment variables');
    return false;
  }

  const expectedAuth = `Bearer ${mcpSecret}`;
  return authHeader === expectedAuth;
}
