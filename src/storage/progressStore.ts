import { openDB, type IDBPDatabase } from 'idb';
import type { UserProgressSnapshot, UserSettings } from '../types/user';
import {
  CURRENT_SCHEMA_VERSION,
  DEFAULT_SETTINGS,
  UserSettingsSchema,
  createEmptySnapshot,
  migrateSnapshot,
} from './schemas';

const DB_NAME = 'python-foundations-lab-db';
const DB_VERSION = 1;
const STORE_NAME = 'progress';
const PROGRESS_KEY = 'user_progress';
const SETTINGS_LS_KEY = 'pfl_user_settings_v1';
const FALLBACK_LS_KEY = 'pfl_progress_fallback_v1';

interface LabDBSchema {
  progress: {
    key: string;
    value: UserProgressSnapshot;
  };
}

let dbPromise: Promise<IDBPDatabase<LabDBSchema>> | null = null;

function hasIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

async function getDb(): Promise<IDBPDatabase<LabDBSchema> | null> {
  if (!hasIndexedDB()) return null;
  if (!dbPromise) {
    dbPromise = openDB<LabDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_LS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return UserSettingsSchema.parse({ ...DEFAULT_SETTINGS, ...parsed });
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_LS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export async function loadProgress(): Promise<UserProgressSnapshot> {
  try {
    const db = await getDb();
    if (db) {
      const stored = await db.get(STORE_NAME, PROGRESS_KEY);
      if (stored) {
        return migrateSnapshot(stored);
      }
    }
  } catch {
    // Fallback to localStorage if IndexedDB fails (e.g. private mode or test env)
  }

  try {
    const rawFallback = localStorage.getItem(FALLBACK_LS_KEY);
    if (rawFallback) {
      return migrateSnapshot(JSON.parse(rawFallback));
    }
  } catch {
    // Ignore corrupt fallback
  }

  return createEmptySnapshot();
}

export async function saveProgress(snapshot: UserProgressSnapshot): Promise<void> {
  const toSave: UserProgressSnapshot = {
    ...snapshot,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: Date.now(),
  };

  try {
    const db = await getDb();
    if (db) {
      await db.put(STORE_NAME, toSave, PROGRESS_KEY);
    }
  } catch {
    // Fallback below handles persistence
  }

  try {
    localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(toSave));
  } catch {
    // Ignore quota errors
  }
}

export async function clearAllUserData(): Promise<UserProgressSnapshot> {
  const empty = createEmptySnapshot();
  try {
    const db = await getDb();
    if (db) {
      await db.delete(STORE_NAME, PROGRESS_KEY);
    }
  } catch {
    // Ignore
  }
  try {
    localStorage.removeItem(FALLBACK_LS_KEY);
  } catch {
    // Ignore
  }
  return empty;
}

export function exportProgressJson(snapshot: UserProgressSnapshot, settings: UserSettings): string {
  const payload: UserProgressSnapshot = {
    ...snapshot,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: Date.now(),
    settings,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedProgress(jsonText: string): {
  snapshot: UserProgressSnapshot;
  settings?: UserSettings;
} {
  const parsed = JSON.parse(jsonText);
  const snapshot = migrateSnapshot(parsed);
  const settings = snapshot.settings
    ? UserSettingsSchema.parse({ ...DEFAULT_SETTINGS, ...snapshot.settings })
    : undefined;
  return { snapshot, settings };
}
