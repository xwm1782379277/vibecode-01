import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import prisma from '../lib/prisma';
import { defaultVaultConfig, hash, normalizePath, parseNote, shouldIndexMarkdown } from './vaultParser';
import type { VaultConfig } from '../types/vault';

const execFileAsync = promisify(execFile);

const DEFAULT_REPO = 'https://github.com/xwm1782379277/knowledge-vault.git';
const DEFAULT_NAME = 'Knowledge Vault';

export async function ensureDefaultVault() {
  const existing = await prisma.vaultSource.findFirst();
  if (existing) return existing;

  return prisma.vaultSource.create({
    data: {
      name: DEFAULT_NAME,
      repoUrl: process.env.KNOWLEDGE_VAULT_REPO || DEFAULT_REPO,
      branch: process.env.KNOWLEDGE_VAULT_BRANCH || 'main',
      rootPath: process.env.KNOWLEDGE_VAULT_ROOT || '',
      config: JSON.stringify(defaultVaultConfig),
    },
  });
}

export async function syncVault(vaultId?: number) {
  const vault = vaultId
    ? await prisma.vaultSource.findUnique({ where: { id: vaultId } })
    : await ensureDefaultVault();
  if (!vault) throw new Error('vault not found');

  const syncRun = await prisma.syncRun.create({
    data: { vaultId: vault.id, status: 'running' },
  });

  const warnings: string[] = [];
  const workdir = path.join(os.tmpdir(), `vibecode-vault-${vault.id}-${Date.now()}`);

  try {
    await execFileAsync('git', ['clone', '--depth', '1', '--branch', vault.branch, vault.repoUrl, workdir], {
      timeout: 120_000,
    });

    const root = vault.rootPath ? path.join(workdir, vault.rootPath) : workdir;
    const files = await collectFiles(root);
    const config = parseConfig(vault.config);
    const markdownFiles = files
      .map((file) => normalizePath(path.relative(root, file)))
      .filter((file) => shouldIndexMarkdown(file, config));

    const parsedNotes = [];
    for (const relativePath of markdownFiles) {
      const absolutePath = path.join(root, relativePath);
      const rawContent = await fs.readFile(absolutePath, 'utf-8');
      parsedNotes.push(parseNote(relativePath, rawContent, markdownFiles, config));

      const existing = await prisma.vaultFile.findUnique({
        where: { vaultId_path: { vaultId: vault.id, path: relativePath } },
      });
      const contentHash = hash(rawContent);

      const file = await prisma.vaultFile.upsert({
        where: { vaultId_path: { vaultId: vault.id, path: relativePath } },
        create: {
          vaultId: vault.id,
          path: relativePath,
          contentHash,
          rawContent,
        },
        update: {
          contentHash,
          rawContent,
          syncedAt: new Date(),
        },
      });

      const parsed = parsedNotes[parsedNotes.length - 1];
      await prisma.note.upsert({
        where: { vaultId_path: { vaultId: vault.id, path: relativePath } },
        create: noteData(vault.id, file.id, parsed),
        update: noteUpdateData(parsed),
      });

      if (existing && existing.contentHash === contentHash) continue;
    }

    await prisma.noteLink.deleteMany({ where: { vaultId: vault.id } });
    const notes = await prisma.note.findMany({
      where: { vaultId: vault.id },
      select: { id: true, path: true },
    });
    const noteByPath = new Map(notes.map((note) => [note.path, note]));

    for (const parsed of parsedNotes) {
      const fromNote = noteByPath.get(parsed.path);
      if (!fromNote) continue;
      for (const link of parsed.links) {
        const toNote = link.resolvedPath ? noteByPath.get(link.resolvedPath) : undefined;
        if (!toNote) warnings.push(`Unresolved link "${link.rawTarget}" in ${parsed.path}`);
        await prisma.noteLink.create({
          data: {
            vaultId: vault.id,
            fromNoteId: fromNote.id,
            toNoteId: toNote?.id,
            rawTarget: link.rawTarget,
            displayText: link.displayText,
            resolvedPath: link.resolvedPath,
          },
        });
      }
    }

    await prisma.syncRun.update({
      where: { id: syncRun.id },
      data: {
        status: 'success',
        finishedAt: new Date(),
        changedFiles: markdownFiles.length,
        warningsJson: JSON.stringify([...new Set(warnings)]),
      },
    });

    return getVaultOverview(vault.id);
  } catch (error) {
    await prisma.syncRun.update({
      where: { id: syncRun.id },
      data: {
        status: 'failed',
        finishedAt: new Date(),
        warningsJson: JSON.stringify([error instanceof Error ? error.message : 'sync failed']),
      },
    });
    throw error;
  } finally {
    await fs.rm(workdir, { recursive: true, force: true });
  }
}

export async function getVaultOverview(vaultId?: number) {
  const vault = vaultId
    ? await prisma.vaultSource.findUnique({ where: { id: vaultId } })
    : await ensureDefaultVault();
  if (!vault) throw new Error('vault not found');

  const [notes, latestSync, unresolvedLinks] = await Promise.all([
    prisma.note.findMany({
      where: { vaultId: vault.id },
      orderBy: [{ updatedValue: 'desc' }, { path: 'asc' }],
      include: {
        outgoingLinks: true,
        incomingLinks: true,
      },
    }),
    prisma.syncRun.findFirst({ where: { vaultId: vault.id }, orderBy: { startedAt: 'desc' } }),
    prisma.noteLink.count({ where: { vaultId: vault.id, toNoteId: null } }),
  ]);

  const tags = new Map<string, number>();
  const folders = new Map<string, number>();
  const types = new Map<string, number>();

  for (const note of notes) {
    folders.set(note.folder || '/', (folders.get(note.folder || '/') ?? 0) + 1);
    types.set(note.noteType, (types.get(note.noteType) ?? 0) + 1);
    for (const tag of parseJson<string[]>(note.tagsJson, [])) {
      tags.set(tag, (tags.get(tag) ?? 0) + 1);
    }
  }

  return {
    vault,
    latestSync,
    stats: {
      notes: notes.length,
      tags: tags.size,
      folders: folders.size,
      unresolvedLinks,
    },
    tags: [...tags.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    folders: [...folders.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    types: [...types.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    recentNotes: notes.slice(0, 8).map(toNoteSummary),
  };
}

export async function listNotes(query?: string) {
  const vault = await ensureDefaultVault();
  const notes = await prisma.note.findMany({
    where: {
      vaultId: vault.id,
      OR: query
        ? [
            { title: { contains: query } },
            { path: { contains: query } },
            { excerpt: { contains: query } },
            { tagsJson: { contains: query } },
          ]
        : undefined,
    },
    orderBy: { path: 'asc' },
  });
  return notes.map(toNoteSummary);
}

export async function getNote(noteId: number) {
  const note = await prisma.note.findUnique({
    where: { id: noteId },
    include: {
      file: true,
      outgoingLinks: true,
      incomingLinks: { include: { fromNote: true } },
    },
  });
  if (!note) return null;
  return {
    ...toNoteSummary(note),
    frontmatter: parseJson<Record<string, unknown>>(note.frontmatterJson, {}),
    headings: parseJson<string[]>(note.headingsJson, []),
    tasks: parseJson<Array<{ text: string; completed: boolean }>>(note.tasksJson, []),
    rawContent: note.file.rawContent,
    outgoingLinks: note.outgoingLinks,
    backlinks: note.incomingLinks.map((link) => toNoteSummary(link.fromNote)),
  };
}

async function collectFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const fullPath = path.join(dir, entry.name);
      return entry.isDirectory() ? collectFiles(fullPath) : Promise.resolve([fullPath]);
    })
  );
  return files.flat();
}

function parseConfig(rawConfig: string): VaultConfig {
  try {
    return { ...defaultVaultConfig, ...JSON.parse(rawConfig) };
  } catch {
    return defaultVaultConfig;
  }
}

function noteData(vaultId: number, fileId: number, parsed: ReturnType<typeof parseNote>) {
  return {
    vaultId,
    fileId,
    path: parsed.path,
    folder: parsed.folder,
    title: parsed.title,
    noteType: parsed.noteType,
    frontmatterJson: JSON.stringify(parsed.frontmatter),
    excerpt: parsed.excerpt,
    tagsJson: JSON.stringify(parsed.tags),
    headingsJson: JSON.stringify(parsed.headings),
    tasksJson: JSON.stringify(parsed.tasks),
    createdValue: parsed.createdValue,
    updatedValue: parsed.updatedValue,
    contentHash: parsed.contentHash,
  };
}

function noteUpdateData(parsed: ReturnType<typeof parseNote>) {
  return {
    folder: parsed.folder,
    title: parsed.title,
    noteType: parsed.noteType,
    frontmatterJson: JSON.stringify(parsed.frontmatter),
    excerpt: parsed.excerpt,
    tagsJson: JSON.stringify(parsed.tags),
    headingsJson: JSON.stringify(parsed.headings),
    tasksJson: JSON.stringify(parsed.tasks),
    createdValue: parsed.createdValue,
    updatedValue: parsed.updatedValue,
    contentHash: parsed.contentHash,
    syncedAt: new Date(),
  };
}

function toNoteSummary(note: {
  id: number;
  path: string;
  folder: string;
  title: string;
  noteType: string;
  excerpt: string;
  tagsJson: string;
  headingsJson?: string;
  updatedValue: string | null;
  createdValue: string | null;
}) {
  return {
    id: note.id,
    path: note.path,
    folder: note.folder,
    title: note.title,
    noteType: note.noteType,
    excerpt: note.excerpt,
    tags: parseJson<string[]>(note.tagsJson, []),
    headings: note.headingsJson ? parseJson<string[]>(note.headingsJson, []) : [],
    updatedValue: note.updatedValue,
    createdValue: note.createdValue,
  };
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
