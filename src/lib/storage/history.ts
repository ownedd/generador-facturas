import type { InvoiceDocument } from "@/lib/types/invoice";
import { getDB, type HistoryRecord } from "@/lib/storage/db";

export type { HistoryRecord };

export async function listHistory(): Promise<HistoryRecord[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex("history", "by-created");
  return all.reverse();
}

export async function getHistoryEntry(id: string): Promise<HistoryRecord | undefined> {
  const db = await getDB();
  return db.get("history", id);
}

export async function appendHistory(document: InvoiceDocument): Promise<HistoryRecord> {
  const db = await getDB();
  const record: HistoryRecord = {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    document: structuredClone(document),
  };
  await db.add("history", record);
  return record;
}

export async function deleteHistoryEntry(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("history", id);
}
