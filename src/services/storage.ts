import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { NoteItem, StorageInfo } from '../types';

interface PocketMindDB extends DBSchema {
  notes: {
    key: string;
    value: NoteItem;
    indexes: {
      'by-created': number;
      'by-task': string;
    };
  };
}

const DB_NAME = 'pocketmind_db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PocketMindDB>> | null = null;

function getDB(): Promise<IDBPDatabase<PocketMindDB>> {
  if (!dbPromise) {
    dbPromise = openDB<PocketMindDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('notes')) {
          const store = db.createObjectStore('notes', { keyPath: 'id' });
          store.createIndex('by-created', 'createdAt');
          store.createIndex('by-task', 'task');
        }
      },
    });
  }
  return dbPromise;
}

export async function saveNote(note: NoteItem): Promise<void> {
  const db = await getDB();
  await db.put('notes', note);
}

export async function getAllNotes(): Promise<NoteItem[]> {
  const db = await getDB();
  const notes = await db.getAllFromIndex('notes', 'by-created');
  return notes.reverse(); // Urutan terbaru di atas
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('notes', id);
}

export async function togglePin(id: string): Promise<boolean> {
  const db = await getDB();
  const note = await db.get('notes', id);
  if (note) {
    note.pinned = !note.pinned;
    await db.put('notes', note);
    return note.pinned;
  }
  return false;
}

export async function clearAllNotes(): Promise<void> {
  const db = await getDB();
  await db.clear('notes');
}

export async function getStorageEstimate(): Promise<StorageInfo | null> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
    try {
      const { usage = 0, quota = 0 } = await navigator.storage.estimate();
      const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
      };

      const percent = quota > 0 ? Math.min(100, Math.round((usage / quota) * 100)) : 0;

      return {
        usage,
        quota,
        usageFormatted: formatBytes(usage),
        quotaFormatted: formatBytes(quota),
        percent,
      };
    } catch {
      return null;
    }
  }
  return null;
}
