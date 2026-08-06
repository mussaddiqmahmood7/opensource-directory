const CATEGORY_NAMES: Record<string, string> = {
  'open-source': 'Open Source',
  'free-saas': 'Free SaaS',
  'ai-models': 'AI Models',
  'developer-tools': 'Developer Tools',
  frameworks: 'Frameworks',
};

const SPECIAL_WORDS: Record<string, string> = {
  ai: 'AI',
  airtable: 'Airtable',
  api: 'API',
  baas: 'BaaS',
  bitly: 'Bitly',
  chatgpt: 'ChatGPT',
  cli: 'CLI',
  clickhouse: 'ClickHouse',
  clojurescript: 'ClojureScript',
  cms: 'CMS',
  css: 'CSS',
  devops: 'DevOps',
  github: 'GitHub',
  gitops: 'GitOps',
  graphql: 'GraphQL',
  html: 'HTML',
  js: 'JS',
  langchain: 'LangChain',
  llm: 'LLM',
  mcp: 'MCP',
  mysql: 'MySQL',
  nextjs: 'Next.js',
  nodejs: 'Node.js',
  ocr: 'OCR',
  paas: 'PaaS',
  pdf: 'PDF',
  php: 'PHP',
  postgresql: 'PostgreSQL',
  pytorch: 'PyTorch',
  q: 'Q',
  rag: 'RAG',
  rest: 'REST',
  s3: 'S3',
  saas: 'SaaS',
  sdk: 'SDK',
  sms: 'SMS',
  sql: 'SQL',
  sqlite: 'SQLite',
  typescript: 'TypeScript',
  ui: 'UI',
  uptimerobot: 'UptimeRobot',
  url: 'URL',
  ux: 'UX',
  websocket: 'WebSocket',
};

/** Converts an MCP-friendly slug into a human-readable taxonomy label. */
export function formatTaxonomyName(value: string): string {
  const normalized = value.trim();
  if (!normalized) return normalized;

  return normalized
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      return (
        SPECIAL_WORDS[lower] ??
        `${lower.charAt(0).toUpperCase()}${lower.slice(1)}`
      );
    })
    .join(' ');
}

export function categoryDisplayName(value: string): string {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, '-');
  return CATEGORY_NAMES[normalized] ?? formatTaxonomyName(value);
}
