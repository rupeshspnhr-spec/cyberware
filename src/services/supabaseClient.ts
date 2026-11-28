import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Environment variables for Supabase (compatible with Vite, Electron & Node test runners)
const envUrl = (
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) ||
  ''
).trim();

const envAnonKey = (
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) ||
  ''
).trim();

/**
 * Checks whether Supabase credentials have been configured with valid non-placeholder values.
 */
export function isSupabaseConfigured(): boolean {
  if (!envUrl || !envAnonKey) return false;
  if (
    envUrl.includes('your-project') ||
    envUrl.includes('placeholder') ||
    envAnonKey.includes('your-anon-key') ||
    envAnonKey.includes('placeholder')
  ) {
    return false;
  }
  return envUrl.startsWith('https://') || envUrl.startsWith('http://');
}

/**
 * Singleton Supabase client instance.
 * Initialized only when credentials are valid; null otherwise.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(envUrl, envAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function getSupabase(): SupabaseClient | null {
  return supabase;
}

export interface SupabaseConfigStatus {
  configured: boolean;
  url: string | null;
  maskedKey: string | null;
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  const configured = isSupabaseConfigured();
  return {
    configured,
    url: configured ? envUrl : null,
    maskedKey:
      configured && envAnonKey.length > 8
        ? `${envAnonKey.slice(0, 6)}...${envAnonKey.slice(-4)}`
        : null,
  };
}
