import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { InvoiceDocument } from "@/lib/types/invoice";

const DB_NAME = "generador-facturas";
const DB_VERSION = 1;

export interface TemplateRecord {
  id: string;
  name: string;
  document: InvoiceDocument;
  updatedAt: number;
}

export interface HistoryRecord {
  id: string;
  createdAt: number;
  document: InvoiceDocument;
}

interface AppDB extends DBSchema {
  templates: {
    key: string;
    value: TemplateRecord;
  };
  history: {
    key: string;
    value: HistoryRecord;
    indexes: { "by-created": number };
  };
}

let dbPromise: Promise<IDBPDatabase<AppDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<AppDB>> {
  if (!dbPromise) {
    dbPromise = openDB<AppDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("templates")) {
          db.createObjectStore("templates", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("history")) {
          const h = db.createObjectStore("history", { keyPath: "id" });
          h.createIndex("by-created", "createdAt");
        }
      },
    });
  }
  return dbPromise;
}
