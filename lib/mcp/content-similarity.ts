import crypto from 'node:crypto';

const COMMON = new Set([
  'about',
  'after',
  'also',
  'been',
  'before',
  'from',
  'have',
  'into',
  'more',
  'only',
  'other',
  'over',
  'such',
  'than',
  'that',
  'their',
  'then',
  'there',
  'these',
  'they',
  'this',
  'through',
  'under',
  'using',
  'when',
  'where',
  'which',
  'with',
  'your',
]);

export function proseTokens(markdown: string) {
  return (
    markdown
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`[^`]*`/g, ' ')
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/<[^>]*>/g, ' ')
      .toLowerCase()
      .match(/[a-z0-9][a-z0-9+.#_-]*/g)
      ?.filter((token) => token.length > 2 && !COMMON.has(token)) ?? []
  );
}

function shingles(tokens: string[], size = 9) {
  const result = new Set<string>();
  for (let index = 0; index <= tokens.length - size; index += 1) {
    result.add(tokens.slice(index, index + size).join(' '));
  }
  return result;
}

export function containmentSimilarity(left: string, right: string) {
  const leftSet = shingles(proseTokens(left));
  const rightSet = shingles(proseTokens(right));
  if (!leftSet.size || !rightSet.size) return 0;
  let shared = 0;
  for (const item of leftSet) if (rightSet.has(item)) shared += 1;
  return shared / Math.min(leftSet.size, rightSet.size);
}

export function longestSharedRun(left: string, right: string) {
  const leftTokens = proseTokens(left);
  const rightTokens = proseTokens(right);
  const positions = new Map<string, number[]>();
  rightTokens.forEach((token, index) => {
    const values = positions.get(token) ?? [];
    values.push(index);
    positions.set(token, values);
  });
  let longest = 0;
  const previous = new Map<number, number>();
  for (const token of leftTokens) {
    const current = new Map<number, number>();
    for (const position of positions.get(token) ?? []) {
      const length = (previous.get(position - 1) ?? 0) + 1;
      current.set(position, length);
      longest = Math.max(longest, length);
    }
    previous.clear();
    for (const [position, length] of current) previous.set(position, length);
  }
  return longest;
}

export function contentFingerprint(markdown: string) {
  return crypto
    .createHash('sha256')
    .update(proseTokens(markdown).join(' '))
    .digest('hex');
}

export function extractCodeBlocks(markdown: string) {
  return [...markdown.matchAll(/```[^\n]*\n([\s\S]*?)```/g)]
    .map((match) => match[1].trim())
    .filter(Boolean);
}
