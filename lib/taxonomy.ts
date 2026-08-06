export const CATEGORY_SLUGS = [
  'ai-ml',
  'analytics',
  'automation',
  'communication',
  'content-cms',
  'databases',
  'developer-tools',
  'devops-infrastructure',
  'design',
  'education',
  'finance',
  'media',
  'monitoring',
  'productivity',
  'security',
  'other',
] as const;

const CATEGORY_NAMES = {
  'ai-ml': 'AI & Machine Learning',
  analytics: 'Analytics',
  automation: 'Automation',
  communication: 'Communication',
  'content-cms': 'Content & CMS',
  databases: 'Databases',
  'developer-tools': 'Developer Tools',
  'devops-infrastructure': 'DevOps & Infrastructure',
  design: 'Design',
  education: 'Education',
  finance: 'Finance',
  media: 'Media',
  monitoring: 'Monitoring',
  productivity: 'Productivity',
  security: 'Security',
  other: 'Other',
} satisfies Record<(typeof CATEGORY_SLUGS)[number], string>;

export const CATEGORY_DISPLAY_NAMES = Object.values(CATEGORY_NAMES) as [
  string,
  ...string[],
];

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
  return (
    (CATEGORY_NAMES as Record<string, string>)[normalized] ??
    formatTaxonomyName(value)
  );
}

export function categorySlug(value: string): (typeof CATEGORY_SLUGS)[number] {
  const normalized = value.trim().toLowerCase();
  const match = CATEGORY_SLUGS.find(
    (slug) =>
      slug === normalized || CATEGORY_NAMES[slug].toLowerCase() === normalized
  );
  return match ?? 'other';
}
