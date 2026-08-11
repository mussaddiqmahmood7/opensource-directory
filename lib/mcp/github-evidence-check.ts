import type { EvidenceManifest } from './evidence-schemas';
import { readableSourceText, safeFetchText } from './safe-source-fetch';

export type QualityGateInput = {
  slug: string;
  githubUrl: string | null | undefined;
  websiteUrl: string | null | undefined;
  license: string | null | undefined;
  tutorialMarkdown: string;
  githubMetrics?: { starsCount: number; lastCommitAt: string };
  evidenceManifest: EvidenceManifest;
};

export type QualityCheck = {
  name: string;
  status: 'passed' | 'failed';
  detail: string;
};

type GithubRepo = {
  archived: boolean;
  stargazers_count: number;
  html_url: string;
  license: { spdx_id: string } | null;
};
type GithubCommit = { commit?: { committer?: { date?: string } } };
type GithubRelease = {
  tag_name: string;
  published_at: string;
  html_url: string;
};

function normalized(value: string) {
  return readableSourceText(value).toLowerCase().replace(/\s+/g, ' ').trim();
}

function normalizedGithubUrl(value: string) {
  return value
    .toLowerCase()
    .replace(/\.git$/i, '')
    .replace(/\/$/, '');
}

function licenseEvidenceMatches(source: string, identifier: string) {
  const text = normalized(source);
  const id = identifier.toLowerCase();
  if (id === 'mit') return text.includes('mit license');
  if (id.startsWith('apache-2')) {
    return text.includes('apache license') && text.includes('version 2.0');
  }
  if (id.startsWith('gpl-3')) {
    return (
      text.includes('gnu general public license') && text.includes('version 3')
    );
  }
  if (id.startsWith('agpl-3')) {
    return (
      text.includes('gnu affero general public license') &&
      text.includes('version 3')
    );
  }
  if (id.startsWith('bsd-3')) return text.includes('redistribution and use');
  return text.includes(normalized(identifier));
}

function githubCoordinates(value: string) {
  const url = new URL(value);
  const parts = url.pathname
    .replace(/^\//, '')
    .replace(/\.git$/i, '')
    .split('/');
  if (
    url.hostname !== 'github.com' ||
    parts.length !== 2 ||
    parts.some((part) => !part)
  ) {
    throw new Error('A canonical github.com/owner/repo URL is required.');
  }
  return { owner: parts[0], repo: parts[1] };
}

export function addQualityCheck(
  checks: QualityCheck[],
  name: string,
  passed: boolean,
  detail: string
) {
  checks.push({ name, status: passed ? 'passed' : 'failed', detail });
}

async function githubJson<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN)
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await safeFetchText(
    `https://api.github.com${path}`,
    headers
  );
  return JSON.parse(response.text) as T;
}

export async function checkGithubEvidence(
  input: QualityGateInput,
  sources: Map<string, string>,
  checks: QualityCheck[]
) {
  if (!input.githubUrl) {
    addQualityCheck(
      checks,
      'repository-evidence',
      false,
      'A GitHub repository is required for automated publication.'
    );
    return;
  }
  try {
    const { owner, repo } = githubCoordinates(input.githubUrl);
    const encoded = `${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
    const [repository, commits, releases] = await Promise.all([
      githubJson<GithubRepo>(`/repos/${encoded}`),
      githubJson<GithubCommit[]>(`/repos/${encoded}/commits?per_page=1`),
      githubJson<GithubRelease[]>(`/repos/${encoded}/releases?per_page=1`),
    ]);
    const manifest = input.evidenceManifest;
    const sameRepo =
      normalizedGithubUrl(repository.html_url) ===
        normalizedGithubUrl(input.githubUrl) &&
      normalizedGithubUrl(manifest.repository.url) ===
        normalizedGithubUrl(input.githubUrl);
    addQualityCheck(
      checks,
      'repository-identity',
      sameRepo,
      sameRepo
        ? 'Repository identity verified.'
        : 'Repository URLs do not match GitHub.'
    );
    addQualityCheck(
      checks,
      'repository-archived',
      !repository.archived,
      repository.archived ? 'Repository is archived.' : 'Repository is active.'
    );
    addQualityCheck(
      checks,
      'repository-stars',
      repository.stargazers_count >= 100,
      `GitHub reports ${repository.stargazers_count} stars.`
    );
    const starDelta = Math.abs(
      repository.stargazers_count - manifest.repository.starsCount
    );
    addQualityCheck(
      checks,
      'star-evidence',
      starDelta <= Math.max(5, repository.stargazers_count * 0.01),
      `Submitted star count differs by ${starDelta}.`
    );

    const commitAt = commits[0]?.commit?.committer?.date;
    const submittedCommit = new Date(
      manifest.repository.lastCommitAt
    ).getTime();
    const currentCommit = commitAt ? new Date(commitAt).getTime() : NaN;
    const recent =
      Number.isFinite(currentCommit) &&
      Date.now() - currentCommit <= 366 * 24 * 60 * 60 * 1000;
    addQualityCheck(
      checks,
      'repository-activity',
      recent,
      commitAt
        ? `Latest commit: ${commitAt}.`
        : 'GitHub returned no commit date.'
    );
    addQualityCheck(
      checks,
      'commit-evidence',
      Number.isFinite(currentCommit) &&
        Math.abs(currentCommit - submittedCommit) <= 5 * 60 * 1000,
      'Submitted commit timestamp checked against GitHub.'
    );
    if (input.githubMetrics) {
      const metricsMatch =
        Math.abs(
          input.githubMetrics.starsCount - manifest.repository.starsCount
        ) <= 5 &&
        Math.abs(
          new Date(input.githubMetrics.lastCommitAt).getTime() - submittedCommit
        ) <=
          5 * 60 * 1000;
      addQualityCheck(
        checks,
        'payload-metrics',
        metricsMatch,
        'Payload metrics checked against the evidence manifest.'
      );
    }

    const githubLicense = repository.license?.spdx_id;
    const licenseMatch =
      !githubLicense ||
      githubLicense === 'NOASSERTION' ||
      githubLicense.toLowerCase() === manifest.license.identifier.toLowerCase();
    addQualityCheck(
      checks,
      'license-api',
      licenseMatch,
      githubLicense
        ? `GitHub license: ${githubLicense}.`
        : 'GitHub has no detected SPDX license; source file is authoritative.'
    );
    const licenseSource = sources.get(manifest.license.sourceUrl) ?? '';
    const payloadLicenseMatch =
      normalized(input.license ?? '') ===
      normalized(manifest.license.identifier);
    const apiLicenseIsExact = Boolean(
      githubLicense &&
      githubLicense !== 'NOASSERTION' &&
      githubLicense.toLowerCase() === manifest.license.identifier.toLowerCase()
    );
    const sourceSupportsLicense =
      licenseEvidenceMatches(licenseSource, manifest.license.identifier) ||
      (apiLicenseIsExact && normalized(licenseSource).length >= 100);
    addQualityCheck(
      checks,
      'license-source',
      sourceSupportsLicense && payloadLicenseMatch,
      'License identifier checked against payload and official source.'
    );

    const release = manifest.release;
    if (release.status === 'verified') {
      const current = releases[0];
      const matches = Boolean(
        current &&
        current.tag_name === release.tag &&
        Math.abs(
          new Date(current.published_at).getTime() -
            new Date(release.publishedAt).getTime()
        ) <=
          5 * 60 * 1000 &&
        normalizedGithubUrl(current.html_url) ===
          normalizedGithubUrl(release.sourceUrl)
      );
      addQualityCheck(
        checks,
        'release-evidence',
        matches,
        current
          ? `Latest release is ${current.tag_name}.`
          : 'GitHub reports no release.'
      );
    } else {
      addQualityCheck(
        checks,
        'release-evidence',
        releases.length === 0,
        releases.length
          ? 'GitHub has releases but the manifest says none.'
          : 'GitHub reports no published releases.'
      );
    }
  } catch (error) {
    addQualityCheck(
      checks,
      'github-verification',
      false,
      error instanceof Error ? error.message : 'GitHub verification failed.'
    );
  }
}
