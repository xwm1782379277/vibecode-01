import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, GitBranch, Link2, RefreshCw, Search, Tags } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import * as vaultApi from '../api/vault';
import type { NoteDetail, NoteSummary, VaultOverview } from '../types/vault';

export default function KnowledgePage() {
  const [overview, setOverview] = useState<VaultOverview | null>(null);
  const [notes, setNotes] = useState<NoteSummary[]>([]);
  const [selected, setSelected] = useState<NoteDetail | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      vaultApi.listNotes(query).then(setNotes).catch(() => setError('搜索失败'));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  const warnings = useMemo(() => {
    if (!overview?.latestSync?.warningsJson) return [];
    try {
      return JSON.parse(overview.latestSync.warningsJson) as string[];
    } catch {
      return [];
    }
  }, [overview]);

  async function loadInitial() {
    setLoading(true);
    setError('');
    try {
      const [overviewData, notesData] = await Promise.all([
        vaultApi.getVaultOverview(),
        vaultApi.listNotes(),
      ]);
      setOverview(overviewData);
      setNotes(notesData);
      if (notesData[0]) {
        setSelected(await vaultApi.getNote(notesData[0].id));
      }
    } catch {
      setError('知识库尚未同步，点击同步按钮拉取 GitHub vault');
    } finally {
      setLoading(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    setError('');
    try {
      const nextOverview = await vaultApi.syncVault();
      const nextNotes = await vaultApi.listNotes(query);
      setOverview(nextOverview);
      setNotes(nextNotes);
      if (nextNotes[0]) setSelected(await vaultApi.getNote(nextNotes[0].id));
    } catch {
      setError('同步失败，请确认后端可以访问 GitHub 且 git 命令可用');
    } finally {
      setSyncing(false);
    }
  }

  async function openNote(note: NoteSummary) {
    setSelected(await vaultApi.getNote(note.id));
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <header className="liquid-glass flex flex-col gap-4 rounded-[1.75rem] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="icon" className="h-10 w-10">
              <Link to="/dashboard" aria-label="返回 Dashboard">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#007aff]">Knowledge</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                Obsidian 知识库
              </h1>
            </div>
          </div>
          <Button onClick={handleSync} disabled={syncing} className="h-11 px-5">
            <RefreshCw className={syncing ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
            {syncing ? '同步中' : '同步 GitHub'}
          </Button>
        </header>

        {error && (
          <div className="mt-4 rounded-2xl border border-amber-200/70 bg-amber-50/70 px-4 py-3 text-sm text-amber-800 backdrop-blur-xl">
            {error}
          </div>
        )}

        <section className="mt-5 grid gap-4 sm:grid-cols-4">
          <Metric label="笔记" value={overview?.stats.notes ?? 0} />
          <Metric label="标签" value={overview?.stats.tags ?? 0} />
          <Metric label="文件夹" value={overview?.stats.folders ?? 0} />
          <Metric label="未解析链接" value={overview?.stats.unresolvedLinks ?? 0} />
        </section>

        <main className="mt-5 grid gap-5 lg:grid-cols-[24rem_1fr]">
          <aside className="liquid-glass rounded-[2rem] p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索标题、路径、正文、标签"
                className="pl-10"
              />
            </div>

            <div className="mt-4 max-h-[34rem] space-y-2 overflow-auto pr-1">
              {loading ? (
                <p className="py-8 text-center text-sm text-slate-500">加载中...</p>
              ) : notes.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">暂无笔记，先同步知识库</p>
              ) : (
                notes.map((note) => (
                  <button
                    key={note.id}
                    onClick={() => openNote(note)}
                    className={`w-full rounded-[1.25rem] border px-4 py-3 text-left transition ${
                      selected?.id === note.id
                        ? 'border-[#007aff]/30 bg-white/68 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_14px_32px_rgba(0,122,255,0.1)]'
                        : 'border-white/55 bg-white/30 hover:bg-white/48'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-semibold text-slate-900">{note.title}</p>
                      <span className="shrink-0 rounded-full bg-slate-900/5 px-2 py-1 text-[11px] font-medium text-slate-500">
                        {note.noteType}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-500">{note.path}</p>
                  </button>
                ))
              )}
            </div>
          </aside>

          <section className="liquid-glass min-h-[38rem] rounded-[2rem] p-6">
            {selected ? (
              <NotePanel note={selected} warnings={warnings} />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                选择一篇笔记查看详情
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="liquid-glass rounded-[1.5rem] p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{value}</p>
    </div>
  );
}

function NotePanel({ note, warnings }: { note: NoteDetail; warnings: string[] }) {
  return (
    <article>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#007aff]">{note.noteType}</p>
          <h2 className="mt-2 text-4xl font-semibold leading-tight tracking-[-0.05em] text-slate-950">
            {note.title}
          </h2>
          <p className="mt-2 text-sm text-slate-500">{note.path}</p>
        </div>
        <div className="rounded-full border border-white/70 bg-white/40 px-3 py-1.5 text-xs font-medium text-slate-500 backdrop-blur-2xl">
          {note.updatedValue || note.createdValue || '未标注日期'}
        </div>
      </div>

      {note.tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {note.tags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-white/48 px-3 py-1 text-xs font-medium text-slate-600">
              <Tags className="h-3 w-3" />
              {tag}
            </span>
          ))}
        </div>
      )}

      <p className="mt-6 text-base leading-8 text-slate-700">{note.excerpt || '这篇笔记暂无摘要。'}</p>

      <div className="mt-7 grid gap-4 md:grid-cols-2">
        <InfoBlock title="标题结构" items={note.headings.slice(0, 8)} empty="暂无标题" />
        <InfoBlock
          title="出链"
          items={note.outgoingLinks.map((link) => link.resolvedPath || `${link.rawTarget} (未解析)`)}
          empty="暂无出链"
          icon={<Link2 className="h-4 w-4" />}
        />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <InfoBlock title="反向链接" items={note.backlinks.map((item) => item.title)} empty="暂无反链" />
        <InfoBlock
          title="同步警告"
          items={warnings.slice(0, 6)}
          empty="暂无警告"
        />
      </div>

      <pre className="mt-6 max-h-64 overflow-auto rounded-[1.5rem] border border-white/60 bg-slate-950/85 p-4 text-xs leading-6 text-slate-100 shadow-inner">
        {note.rawContent}
      </pre>
    </article>
  );
}

function InfoBlock({
  title,
  items,
  empty,
  icon,
}: {
  title: string;
  items: string[];
  empty: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-[1.5rem] border border-white/62 bg-white/34 p-4 backdrop-blur-2xl">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
        {icon}
        {title}
      </div>
      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">{empty}</p>
        ) : (
          items.map((item) => (
            <p key={item} className="truncate text-sm text-slate-600">
              {item}
            </p>
          ))
        )}
      </div>
    </div>
  );
}
