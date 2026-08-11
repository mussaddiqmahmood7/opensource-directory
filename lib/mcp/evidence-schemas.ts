import { z } from 'zod';

const EvidenceUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  }, 'Evidence URLs must use HTTPS and must not contain credentials.');

export const EvidenceSourceSchema = z.object({
  url: EvidenceUrlSchema,
  kind: z.enum([
    'repository',
    'readme',
    'documentation',
    'license',
    'release',
    'security',
    'website',
  ]),
  accessedAt: z.string().datetime(),
});

export const ClaimEvidenceSchema = z.object({
  claim: z.string().trim().min(20).max(500),
  sourceUrl: EvidenceUrlSchema,
  sourceExcerpt: z.string().trim().min(20).max(1200),
});

export const TechnicalEvidenceSchema = z.object({
  excerpt: z.string().trim().min(2).max(3000),
  sourceUrl: EvidenceUrlSchema,
});

const ReleaseEvidenceSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('verified'),
    tag: z.string().trim().min(1).max(120),
    publishedAt: z.string().datetime(),
    sourceUrl: EvidenceUrlSchema,
  }),
  z.object({
    status: z.literal('no-releases'),
    sourceUrl: EvidenceUrlSchema,
  }),
]);

export const EvidenceManifestSchema = z
  .object({
    sources: z.array(EvidenceSourceSchema).min(3).max(10),
    claims: z.array(ClaimEvidenceSchema).min(5).max(40),
    technicalExcerpts: z.array(TechnicalEvidenceSchema).min(1).max(12),
    repository: z.object({
      url: EvidenceUrlSchema,
      starsCount: z.number().int().min(100),
      lastCommitAt: z.string().datetime(),
      archived: z.literal(false),
    }),
    license: z.object({
      identifier: z.string().trim().min(2).max(80),
      sourceUrl: EvidenceUrlSchema,
    }),
    release: ReleaseEvidenceSchema,
  })
  .superRefine((manifest, ctx) => {
    const sources = new Set(manifest.sources.map((source) => source.url));
    if (sources.size !== manifest.sources.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'Evidence sources must use unique URLs.',
        path: ['sources'],
      });
    }
    const referenced = [
      ...manifest.claims.map((claim) => claim.sourceUrl),
      ...manifest.technicalExcerpts.map((item) => item.sourceUrl),
      manifest.license.sourceUrl,
      manifest.release.sourceUrl,
      manifest.repository.url,
    ];
    for (const url of referenced) {
      if (!sources.has(url)) {
        ctx.addIssue({
          code: 'custom',
          message: `Referenced evidence URL is missing from sources: ${url}`,
          path: ['sources'],
        });
      }
    }
    if (
      new Set(manifest.claims.map((item) => item.claim)).size !==
      manifest.claims.length
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Claim evidence must not contain duplicate claims.',
        path: ['claims'],
      });
    }
    const sourceKinds = new Set(manifest.sources.map((source) => source.kind));
    for (const kind of ['repository', 'license', 'release'] as const) {
      if (!sourceKinds.has(kind)) {
        ctx.addIssue({
          code: 'custom',
          message: `Evidence sources must include kind: ${kind}.`,
          path: ['sources'],
        });
      }
    }
    const requiredTypedSources = [
      ['repository', manifest.repository.url],
      ['license', manifest.license.sourceUrl],
      ['release', manifest.release.sourceUrl],
    ] as const;
    for (const [kind, url] of requiredTypedSources) {
      if (
        !manifest.sources.some(
          (source) => source.kind === kind && source.url === url
        )
      ) {
        ctx.addIssue({
          code: 'custom',
          message: `${kind} evidence must reference its matching source kind.`,
          path: ['sources'],
        });
      }
    }
  });

export const PublicationModeSchema = z
  .enum(['publish-if-passed', 'draft'])
  .default('publish-if-passed');

export type EvidenceManifest = z.infer<typeof EvidenceManifestSchema>;
