export interface NoteSummary {
  id: number;
  path: string;
  folder: string;
  title: string;
  noteType: string;
  excerpt: string;
  tags: string[];
  headings: string[];
  updatedValue?: string | null;
  createdValue?: string | null;
}

export interface VaultOverview {
  vault: {
    id: number;
    name: string;
    repoUrl: string;
    branch: string;
  };
  latestSync?: {
    status: string;
    startedAt: string;
    finishedAt?: string | null;
    changedFiles: number;
    warningsJson: string;
  } | null;
  stats: {
    notes: number;
    tags: number;
    folders: number;
    unresolvedLinks: number;
  };
  tags: Array<{ name: string; count: number }>;
  folders: Array<{ name: string; count: number }>;
  types: Array<{ name: string; count: number }>;
  recentNotes: NoteSummary[];
}

export interface NoteDetail extends NoteSummary {
  frontmatter: Record<string, unknown>;
  tasks: Array<{ text: string; completed: boolean }>;
  rawContent: string;
  outgoingLinks: Array<{
    id: number;
    rawTarget: string;
    displayText?: string | null;
    resolvedPath?: string | null;
    toNoteId?: number | null;
  }>;
  backlinks: NoteSummary[];
}
