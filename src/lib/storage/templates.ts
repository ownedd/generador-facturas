import type { InvoiceDocument } from "@/lib/types/invoice";
import { getDB, type TemplateRecord } from "@/lib/storage/db";

export type { TemplateRecord };

export async function listTemplates(): Promise<TemplateRecord[]> {
  const db = await getDB();
  const all = await db.getAll("templates");
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getTemplate(id: string): Promise<TemplateRecord | undefined> {
  const db = await getDB();
  return db.get("templates", id);
}

export async function saveTemplate(
  name: string,
  document: InvoiceDocument,
  id?: string
): Promise<TemplateRecord> {
  const db = await getDB();
  const now = Date.now();
  const record: TemplateRecord = {
    id: id ?? crypto.randomUUID(),
    name: name.trim(),
    document,
    updatedAt: now,
  };
  await db.put("templates", record);
  return record;
}

export async function deleteTemplate(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("templates", id);
}
