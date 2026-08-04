import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const PAGE_SIZE = 100;
const REQUIRED_ENV = ['TILOBOX_MCP_URL', 'MCP_SECRET', 'GITHUB_TOKEN'];

function assertEnvironment() {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }
}

function parseToolResult(result) {
  if (result.isError) throw new Error('MCP tool returned an error');
  const block = result.content.find((item) => item.type === 'text');
  if (!block) throw new Error('MCP tool returned no text result');
  return JSON.parse(block.text);
}

async function callTool(client, name, args) {
  return parseToolResult(await client.callTool({ name, arguments: args }));
}

function repositoryName(githubUrl) {
  const url = new URL(githubUrl);
  if (url.hostname.toLowerCase() !== 'github.com') {
    throw new Error(`Unsupported GitHub host: ${url.hostname}`);
  }
  const [owner, repoWithSuffix] = url.pathname.split('/').filter(Boolean);
  if (!owner || !repoWithSuffix) throw new Error('Missing owner or repository');
  return `${owner}/${repoWithSuffix.replace(/\.git$/i, '')}`;
}

function retryDelayMs(response, attempt) {
  const retryAfter = Number(response.headers.get('retry-after'));
  if (Number.isFinite(retryAfter) && retryAfter > 0) return retryAfter * 1_000;
  const resetAt = Number(response.headers.get('x-ratelimit-reset')) * 1_000;
  if (Number.isFinite(resetAt) && resetAt > Date.now()) {
    return resetAt - Date.now() + 2_000;
  }
  return Math.min(60_000, 2 ** attempt * 1_000);
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function fetchGithubMetrics(target) {
  const repo = repositoryName(target.githubUrl);
  const endpoint = `https://api.github.com/repos/${repo}`;

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const response = await fetch(endpoint, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'TiloBox-GitHub-Metrics-Sync',
      },
    });

    if (response.ok) {
      const repository = await response.json();
      if (!repository.pushed_at)
        throw new Error('Repository has no pushed_at value');
      return {
        slug: target.slug,
        starsCount: repository.stargazers_count,
        lastCommitAt: repository.pushed_at,
      };
    }

    if (response.status === 404) throw new Error('Repository not found');
    if (
      response.status !== 403 &&
      response.status !== 429 &&
      response.status < 500
    ) {
      throw new Error(`GitHub returned HTTP ${response.status}`);
    }
    await wait(retryDelayMs(response, attempt));
  }

  throw new Error('GitHub request failed after five attempts');
}

async function syncPage(client, targets) {
  const metrics = [];
  const failures = [];

  for (const target of targets) {
    try {
      metrics.push(await fetchGithubMetrics(target));
    } catch (error) {
      failures.push({
        slug: target.slug,
        reason: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const result = metrics.length
    ? await callTool(client, 'bulk_update_github_metrics', { items: metrics })
    : { updated: 0, notFound: [] };
  return { result, failures };
}

async function main() {
  assertEnvironment();
  const transport = new StreamableHTTPClientTransport(
    new URL(process.env.TILOBOX_MCP_URL),
    {
      requestInit: {
        headers: { Authorization: `Bearer ${process.env.MCP_SECRET}` },
      },
    }
  );
  const client = new Client({ name: 'tilobox-github-sync', version: '1.0.0' });
  await client.connect(transport);

  let afterSlug;
  let updated = 0;
  const failures = [];

  try {
    do {
      const page = await callTool(client, 'list_github_sync_targets', {
        afterSlug,
        limit: PAGE_SIZE,
      });
      const pageResult = await syncPage(client, page.targets);
      updated += pageResult.result.updated;
      failures.push(...pageResult.failures);
      afterSlug = page.nextCursor ?? undefined;
      console.log(
        JSON.stringify({
          updated,
          failures: failures.length,
          nextCursor: afterSlug,
        })
      );
    } while (afterSlug);
  } finally {
    await client.close();
  }

  console.log(JSON.stringify({ success: true, updated, failures }, null, 2));
  if (failures.length > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
