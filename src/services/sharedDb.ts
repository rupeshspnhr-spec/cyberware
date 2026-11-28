import type {
  LearningProgress,
  UserHistory,
  UserProfile,
} from '../types/cyberaware';
import type { ThemeState } from './theme';

export interface SharedDatabase {
  users: UserProfile[];
  histories: Record<string, UserHistory>;
  preferences: Record<string, ThemeState>;
  learningProgress: Record<string, LearningProgress>;
  lastUpdated: string;
}

const DEFAULT_DB: SharedDatabase = {
  users: [],
  histories: {},
  preferences: {},
  learningProgress: {},
  lastUpdated: new Date().toISOString(),
};

declare global {
  interface Window {
    electronAPI?: {
      isElectron?: boolean;
      platform?: string;
      version?: string;
      appName?: string;
      readSharedDb?: () => Promise<SharedDatabase | null>;
      writeSharedDb?: (data: SharedDatabase) => Promise<{ success: boolean }>;
    };
  }
}

/**
 * Loads the shared database file across Web and Windows Desktop environments.
 */
export async function loadSharedDb(): Promise<SharedDatabase> {
  // 1. If running inside Electron desktop app
  if (typeof window !== 'undefined' && window.electronAPI?.readSharedDb) {
    try {
      const data = await window.electronAPI.readSharedDb();
      if (data && Array.isArray(data.users)) {
        return data;
      }
    } catch (err) {
      console.warn('Failed reading shared database via Electron IPC:', err);
    }
  }

  // 2. If running inside Web Browser, fetch from local Vite API middleware
  if (typeof window !== 'undefined' && typeof fetch !== 'undefined') {
    try {
      const res = await fetch('/__cyberaware_api/db', {
        headers: { 'Accept': 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.users)) {
          return data;
        }
      }
    } catch {
      // Dev server middleware not available (e.g. static production preview without server)
    }
  }

  return DEFAULT_DB;
}

/**
 * Persists the shared database file across Web and Windows Desktop environments.
 */
export async function saveSharedDb(db: SharedDatabase): Promise<boolean> {
  db.lastUpdated = new Date().toISOString();

  // 1. If running inside Electron desktop app
  if (typeof window !== 'undefined' && window.electronAPI?.writeSharedDb) {
    try {
      const res = await window.electronAPI.writeSharedDb(db);
      return res.success;
    } catch (err) {
      console.warn('Failed writing shared database via Electron IPC:', err);
    }
  }

  // 2. If running inside Web Browser, post to local Vite API middleware
  if (typeof window !== 'undefined' && typeof fetch !== 'undefined') {
    try {
      const res = await fetch('/__cyberaware_api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(db),
      });
      return res.ok;
    } catch {
      // Dev server middleware not available
    }
  }

  return false;
}
