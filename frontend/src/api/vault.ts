import client from './client';
import type { NoteDetail, NoteSummary, VaultOverview } from '../types/vault';

export async function getVaultOverview(): Promise<VaultOverview> {
  const { data } = await client.get<VaultOverview>('/vault/overview');
  return data;
}

export async function syncVault(): Promise<VaultOverview> {
  const { data } = await client.post<VaultOverview>('/vault/sync');
  return data;
}

export async function listNotes(query?: string): Promise<NoteSummary[]> {
  const { data } = await client.get<NoteSummary[]>('/vault/notes', {
    params: query ? { q: query } : undefined,
  });
  return data;
}

export async function getNote(id: number): Promise<NoteDetail> {
  const { data } = await client.get<NoteDetail>(`/vault/notes/${id}`);
  return data;
}
