import { and, isNotNull, ne } from 'drizzle-orm';
import { db } from '@/db';
import { listings } from '@/db/schema';
import {
  containmentSimilarity,
  contentFingerprint,
  extractCodeBlocks,
  longestSharedRun,
} from './content-similarity';
import {
  addQualityCheck,
  checkGithubEvidence,
  type QualityCheck,
  type QualityGateInput,
} from './github-evidence-check';
import { readableSourceText, safeFetchText } from './safe-source-fetch';

const SOURCE_OVERLAP_LIMIT = 0.2;
const CORPUS_OVERLAP_LIMIT = 0.16;
const MAX_EVIDENCE_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function normalized(value: string) {
  return readableSourceText(value).toLowerCase().replace(/\s+/g, ' ').trim();
}

async function checkCorpus(input: QualityGateInput, checks: QualityCheck[]) {
  const existing = await db
    .select({ slug: listings.slug, tutorial: listings.tutorialMarkdown })
    .from(listings)
    .where(
      and(isNotNull(listings.tutorialMarkdown), ne(listings.slug, input.slug))
    );
  let closest = { slug: '', score: 0, run: 0 };
  for (const item of existing) {
    if (!item.tutorial) continue;
    const score = containmentSimilarity(input.tutorialMarkdown, item.tutorial);
    const run = longestSharedRun(input.tutorialMarkdown, item.tutorial);
    if (score > closest.score || run > closest.run)
      closest = { slug: item.slug, score, run };
  }
  const passed = closest.score < CORPUS_OVERLAP_LIMIT && closest.run < 24;
  addQualityCheck(
    checks,
    'internal-duplication',
    passed,
    closest.slug
      ? `Closest page: ${closest.slug}; overlap ${(closest.score * 100).toFixed(1)}%; longest run ${closest.run} words.`
      : 'No existing tutorial corpus was available.'
  );
  return closest.score;
}

async function fetchEvidenceSources(
  input: QualityGateInput,
  checks: QualityCheck[]
) {
  const sources = new Map<string, string>();
  await Promise.all(
    input.evidenceManifest.sources.map(async (source) => {
      try {
        const result = await safeFetchText(source.url);
        sources.set(source.url, result.text);
        addQualityCheck(
          checks,
          `source:${source.kind}`,
          true,
          `${source.url} returned usable content.`
        );
      } catch (error) {
        addQualityCheck(
          checks,
          `source:${source.kind}`,
          false,
          `${source.url}: ${error instanceof Error ? error.message : 'fetch failed'}`
        );
      }
    })
  );
  return sources;
}

function checkEvidenceMappings(
  input: QualityGateInput,
  sources: Map<string, string>,
  checks: QualityCheck[]
) {
  const now = Date.now();
  const datesFresh = input.evidenceManifest.sources.every((source) => {
    const accessed = new Date(source.accessedAt).getTime();
    return (
      accessed <= now + 5 * 60 * 1000 && now - accessed <= MAX_EVIDENCE_AGE_MS
    );
  });
  addQualityCheck(
    checks,
    'evidence-freshness',
    datesFresh,
    'All evidence must have been accessed within seven days.'
  );

  const proseParagraphs = input.tutorialMarkdown
    .replace(/```[\s\S]*?```/g, ' ')
    .split(/\n\s*\n|\n(?=[*-]\s)/)
    .map((paragraph) => paragraph.trim())
    .filter(
      (paragraph) => paragraph.length >= 80 && !paragraph.startsWith('#')
    );
  const claimsPass = input.evidenceManifest.claims.every((claim) => {
    const source = normalized(sources.get(claim.sourceUrl) ?? '');
    const citedParagraph = proseParagraphs.some(
      (paragraph) =>
        normalized(paragraph).includes(normalized(claim.claim)) &&
        paragraph.includes(claim.sourceUrl)
    );
    return citedParagraph && source.includes(normalized(claim.sourceExcerpt));
  });
  addQualityCheck(
    checks,
    'claim-source-map',
    claimsPass,
    'Claims must appear in the article, cite their source URL, and use a verified source excerpt.'
  );
  const coveredParagraphs = proseParagraphs.filter((paragraph) =>
    input.evidenceManifest.claims.some((claim) =>
      normalized(paragraph).includes(normalized(claim.claim))
    )
  ).length;
  const claimCoverage = proseParagraphs.length
    ? coveredParagraphs / proseParagraphs.length
    : 0;
  addQualityCheck(
    checks,
    'claim-coverage',
    claimCoverage >= 0.8,
    `${coveredParagraphs}/${proseParagraphs.length} material prose paragraphs map to submitted claims.`
  );

  const articleUrls = [
    ...input.tutorialMarkdown.matchAll(/https?:\/\/[^\s)>\]]+/g),
  ].map((match) => match[0].replace(/[.,;:'"]+$/, ''));
  const linksPass =
    articleUrls.length > 0 && articleUrls.every((url) => sources.has(url));
  addQualityCheck(
    checks,
    'article-links',
    linksPass,
    `${new Set(articleUrls).size} article URL(s) checked against reachable evidence sources.`
  );

  const codeBlocks = extractCodeBlocks(input.tutorialMarkdown);
  const technicalPass =
    codeBlocks.length > 0 &&
    codeBlocks.every((block) =>
      input.evidenceManifest.technicalExcerpts.some(
        (item) =>
          normalized(item.excerpt) === normalized(block) &&
          normalized(sources.get(item.sourceUrl) ?? '').includes(
            normalized(item.excerpt)
          )
      )
    );
  addQualityCheck(
    checks,
    'technical-excerpts',
    technicalPass,
    `${codeBlocks.length} fenced block(s) checked against official sources.`
  );
  if (input.websiteUrl) {
    addQualityCheck(
      checks,
      'official-website',
      sources.has(input.websiteUrl),
      'Official website must be included in the verified source set.'
    );
  }
}

function checkSourceOriginality(
  input: QualityGateInput,
  sources: Map<string, string>,
  checks: QualityCheck[]
) {
  let maximumSourceOverlap = 0;
  let maximumSourceRun = 0;
  for (const source of sources.values()) {
    const readable = readableSourceText(source);
    maximumSourceOverlap = Math.max(
      maximumSourceOverlap,
      containmentSimilarity(input.tutorialMarkdown, readable)
    );
    maximumSourceRun = Math.max(
      maximumSourceRun,
      longestSharedRun(input.tutorialMarkdown, readable)
    );
  }
  const passed =
    maximumSourceOverlap < SOURCE_OVERLAP_LIMIT && maximumSourceRun < 22;
  addQualityCheck(
    checks,
    'source-plagiarism',
    passed,
    `Maximum source overlap ${(maximumSourceOverlap * 100).toFixed(1)}%; longest run ${maximumSourceRun} words.`
  );
  return { maximumSourceOverlap, maximumSourceRun };
}

export async function runListingQualityGate(input: QualityGateInput) {
  const checks: QualityCheck[] = [];
  const sources = await fetchEvidenceSources(input, checks);
  checkEvidenceMappings(input, sources, checks);
  const sourceMetrics = checkSourceOriginality(input, sources, checks);
  await checkGithubEvidence(input, sources, checks);
  const internalOverlap = await checkCorpus(input, checks);
  const checkedAt = new Date().toISOString();
  return {
    passed: checks.every((check) => check.status === 'passed'),
    checkedAt,
    checks,
    metrics: { ...sourceMetrics, internalOverlap },
    contentFingerprint: contentFingerprint(input.tutorialMarkdown),
  };
}

export type ListingQualityReport = Awaited<
  ReturnType<typeof runListingQualityGate>
>;
