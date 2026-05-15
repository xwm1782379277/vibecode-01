export interface VaultConfig {
  include: string[];
  exclude: string[];
  noteTypes: Array<{
    type: string;
    pathIncludes?: string[];
    frontmatterKeys?: string[];
  }>;
  frontmatterAliases: Record<string, string[]>;
}

export interface ParsedNote {
  path: string;
  folder: string;
  title: string;
  noteType: string;
  frontmatter: Record<string, unknown>;
  body: string;
  excerpt: string;
  tags: string[];
  headings: string[];
  tasks: Array<{ text: string; completed: boolean }>;
  links: Array<{
    rawTarget: string;
    displayText?: string;
    resolvedPath?: string;
  }>;
  createdValue?: string;
  updatedValue?: string;
  contentHash: string;
}
