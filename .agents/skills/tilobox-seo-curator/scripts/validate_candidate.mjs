#!/usr/bin/env node
/**
 * Preflight qualification validator for TiloBox candidate repositories.
 * Enforces the Pure Web Application Standard and checks against disqualified classes.
 */

const ALLOWED_CATEGORIES = new Set([
  'taxi-logistics',
  'healthcare-medical',
  'salon-barber-booking',
  'education-schools',
  'restaurants-food',
  'hotels-hospitality',
  'gyms-fitness',
  'ecommerce-storefronts',
  'portfolios-personal',
  'landing-pages',
  'jobboards-realestate',
  'business-saas',
  'content-publishing'
]);

const DISQUALIFIED_PATTERNS = [
  { pattern: /\bservice mesh\b/i, reason: 'DevOps / Service Mesh (not an end-user web application)' },
  { pattern: /\b(kubernetes|k8s|helm chart|docker daemon|istio|consul)\b/i, reason: 'Cloud / Container plumbing' },
  { pattern: /\b(npm package|pip package|composer package|go module|cargo crate|ruby gem)\b/i, reason: 'Code library / package' },
  { pattern: /\b(sdk|client library|rest api client|wrapper library)\b/i, reason: 'Developer SDK / API client' },
  { pattern: /\b(cli tool|command-line tool|terminal utility|tui|linter|code formatter)\b/i, reason: 'CLI / Terminal utility' },
  { pattern: /\b(static site generator|documentation generator|ssg compiler)\b/i, reason: 'Static compiler (not a self-hosted web app)' },
  { pattern: /\b(wpf|javafx|electron desktop|macos window|gtk desktop|qt desktop)\b/i, reason: 'Desktop-only application' },
  { pattern: /\b(ui component|picker widget|modal widget|embed snippet|plugin package)\b/i, reason: 'Code widget / embed snippet' },
  { pattern: /\b(trading bot|crypto wallet|hardware wallet|crypto portfolio)\b/i, reason: 'Crypto / Trading tool' },
  { pattern: /\b(fine-tuning framework|llm training|weights runner|model runner)\b/i, reason: 'AI model training / CLI script' }
];

export function validateCandidate({ name, tagline = '', description = '', category }) {
  const errors = [];
  const text = `${name} ${tagline} ${description}`;

  if (!ALLOWED_CATEGORIES.has(category)) {
    errors.push(`Invalid category '${category}'. Must be one of: ${Array.from(ALLOWED_CATEGORIES).join(', ')}`);
  }

  for (const { pattern, reason } of DISQUALIFIED_PATTERNS) {
    if (pattern.test(text)) {
      errors.push(`Disqualified: ${reason} (matched: ${pattern})`);
    }
  }

  if (category === 'business-saas' && !/\b(crm|erp|invoice|billing|helpdesk|kanban|analytics|accounting|saas|project management)\b/i.test(text)) {
    errors.push('Unverified Business Web SaaS: Text does not specify a real business web SaaS function.');
  }

  if (category === 'taxi-logistics' && !/\b(taxi|cab|fleet|dispatch|vehicle tracking)\b/i.test(text)) {
    errors.push('Unverified Taxi/Logistics: Must be a genuine taxi, cab, or fleet dispatch portal.');
  }

  return {
    candidate: name,
    category,
    qualified: errors.length === 0,
    errors
  };
}

// CLI runner
if (process.argv[1] && process.argv[1].endsWith('validate_candidate.mjs')) {
  const args = process.argv.slice(2);
  const getArg = (flag) => {
    const idx = args.indexOf(flag);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : '';
  };

  const name = getArg('--name');
  const tagline = getArg('--tagline');
  const description = getArg('--description');
  const category = getArg('--category');

  if (!name || !category) {
    console.error('Usage: node validate_candidate.mjs --name "<name>" --category "<category>" [--tagline "<tagline>"]');
    process.exit(1);
  }

  const result = validateCandidate({ name, tagline, description, category });
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.qualified ? 0 : 1);
}
