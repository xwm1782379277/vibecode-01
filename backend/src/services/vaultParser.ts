import crypto from 'node:crypto';
import path from 'node:path';
import type { ParsedNote, VaultConfig } from '../types/vault';

export const defaultVaultConfig: VaultConfig = {
  include: ['**/*.md'],
  exclude: ['.git/**'],
  noteTypes: [
    { type: 'daily', pathIncludes: ['/daily/'], frontmatterKeys: ['date'] },
    { type: 'template', pathIncludes: ['/templates/'] },
    { type: 'system', pathIncludes: ['/docs/superpowers/'] },
    { type: 'topic', pathIncludes: ['/topics/'] },
  ],
  frontmatterAliases: {
    tags: ['tags', 'tag'],
    created: ['created', 'createdAt', 'date'],
    updated: ['updated', 'updatedAt', 'modified'],
  },
};

export function shouldIndexMarkdown(filePath: string, config: VaultConfig): boolean {
  const normalized = normalizePath(filePath);
  if (!normalized.endsWith('.md')) return false;
  return !config.exclude.some((pattern) => matchesSimplePattern(normalized, pattern));
}

export function parseNote(
  filePath: string,
  rawContent: string,
  allPaths: string[],
  config: VaultConfig
): ParsedNote {
  const normalizedPath = normalizePath(filePath);
  const { frontmatter, body } = splitFrontmatter(rawContent);
  const title = extractTitle(normalizedPath, body);
  const aliases = config.frontmatterAliases;
  const tags = getStringArray(frontmatter, aliases.tags ?? ['tags']);
  const headings = [...body.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => m[1].trim());
  const tasks = [...body.matchAll(/^\s*-\s+\[([ xX])\]\s+(.+)$/gm)].map((m) => ({
    completed: m[1].toLowerCase() === 'x',
    text: m[2].trim(),
  }));
  const linkBody = stripFencedCode(body);
  const links = parseWikilinks(linkBody, allPaths);

  return {
    path: normalizedPath,
    folder: path.posix.dirname(normalizedPath) === '.' ? '' : path.posix.dirname(normalizedPath),
    title,
    noteType: inferNoteType(normalizedPath, frontmatter, config),
    frontmatter,
    body,
    excerpt: makeExcerpt(body),
    tags,
    headings,
    tasks,
    links,
    createdValue: getStringValue(frontmatter, aliases.created ?? ['created']),
    updatedValue: getStringValue(frontmatter, aliases.updated ?? ['updated']),
    contentHash: hash(rawContent),
  };
}

export function normalizePath(value: string): string {
  return value.replace(/\\/g, '/').replace(/^\/+/, '');
}

export function hash(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function splitFrontmatter(content: string): {
  frontmatter: Record<string, unknown>;
  body: string;
} {
  if (!content.startsWith('---')) return { frontmatter: {}, body: content };
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { frontmatter: {}, body: content };
  return {
    frontmatter: parseSimpleYaml(match[1]),
    body: content.slice(match[0].length),
  };
}

function parseSimpleYaml(yaml: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = yaml.split(/\r?\n/);
  let currentKey: string | null = null;

  for (const line of lines) {
    if (!line.trim()) continue;
    const listMatch = line.match(/^\s+-\s*(.*)$/);
    if (listMatch && currentKey) {
      const current = Array.isArray(result[currentKey]) ? (result[currentKey] as string[]) : [];
      current.push(stripQuotes(listMatch[1].trim()));
      result[currentKey] = current;
      continue;
    }

    const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!keyMatch) continue;
    const [, key, rawValue] = keyMatch;
    currentKey = key;
    const value = rawValue.trim();
    if (!value) {
      result[key] = [];
    } else if (value.startsWith('[') && value.endsWith(']')) {
      result[key] = value
        .slice(1, -1)
        .split(',')
        .map((item) => stripQuotes(item.trim()))
        .filter(Boolean);
    } else {
      result[key] = stripQuotes(value);
    }
  }

  return result;
}

function stripQuotes(value: string): string {
  return value.replace(/^["']|["']$/g, '');
}

function extractTitle(filePath: string, body: string): string {
  const heading = body.match(/^#\s+(.+)$/m);
  if (heading) return heading[1].trim();
  return path.posix.basename(filePath, '.md');
}

function inferNoteType(
  filePath: string,
  frontmatter: Record<string, unknown>,
  config: VaultConfig
): string {
  const wrapped = `/${filePath}`;
  for (const rule of config.noteTypes) {
    const pathMatched = rule.pathIncludes?.some((part) => wrapped.includes(part)) ?? false;
    const fmMatched = rule.frontmatterKeys?.some((key) => key in frontmatter) ?? false;
    if (pathMatched || fmMatched) return rule.type;
  }
  return 'note';
}

function getStringArray(frontmatter: Record<string, unknown>, keys: string[]): string[] {
  for (const key of keys) {
    const value = frontmatter[key];
    if (Array.isArray(value)) return value.map(String).filter(Boolean);
    if (typeof value === 'string' && value.trim()) return [value.trim()];
  }
  return [];
}

function getStringValue(frontmatter: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = frontmatter[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
}

function makeExcerpt(body: string): string {
  return stripFencedCode(body)
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ')
    .slice(0, 220);
}

function stripFencedCode(body: string): string {
  return body.replace(/```[\s\S]*?```/g, '');
}

function parseWikilinks(
  body: string,
  allPaths: string[]
): Array<{ rawTarget: string; displayText?: string; resolvedPath?: string }> {
  return [...body.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)].map((match) => {
    const rawTarget = normalizePath(match[1].trim());
    return {
      rawTarget,
      displayText: match[2]?.trim(),
      resolvedPath: resolveWikilink(rawTarget, allPaths),
    };
  });
}

function resolveWikilink(target: string, allPaths: string[]): string | undefined {
  const normalized = normalizePath(target).replace(/\.md$/, '');
  const exact = allPaths.find((p) => p.replace(/\.md$/, '') === normalized);
  if (exact) return exact;

  const withMd = `${normalized}.md`;
  const exactWithMd = allPaths.find((p) => p === withMd);
  if (exactWithMd) return exactWithMd;

  const basename = path.posix.basename(normalized);
  const basenameMatch = allPaths.find((p) => path.posix.basename(p, '.md') === basename);
  return basenameMatch;
}

function matchesSimplePattern(filePath: string, pattern: string): boolean {
  if (pattern.endsWith('/**')) return filePath.startsWith(pattern.slice(0, -3));
  if (pattern.startsWith('**/*')) return filePath.endsWith(pattern.slice(4));
  return filePath === pattern || filePath.startsWith(pattern.replace(/\*\*$/, ''));
}
