import type { User } from '@supabase/supabase-js';
import type { UserProfile } from '../types/cyberaware';
import { getSupabase, isSupabaseConfigured } from './supabaseClient';

export interface AuthResponse {
  success: boolean;
  user?: UserProfile;
  error?: string;
  requiresEmailConfirmation?: boolean;
}

/**
 * Maps a Supabase Auth User + profile row to CyberAware's UserProfile model.
 */
export function mapSupabaseUserToProfile(
  authUser: User,
  profileRow?: {
    name?: string;
    role?: string;
    avatar_bg?: string;
    created_at?: string;
  } | null
): UserProfile {
  const metadata = authUser.user_metadata || {};
  const name =
    profileRow?.name ||
    metadata.name ||
    metadata.full_name ||
    (authUser.email ? authUser.email.split('@')[0] : 'CyberAware User');

  const formattedName =
    name.charAt(0).toUpperCase() + name.slice(1);

  const role = (profileRow?.role || metadata.role || 'citizen') as
    | 'citizen'
    | 'student'
    | 'researcher';

  const avatarBg =
    profileRow?.avatar_bg || metadata.avatarBg || 'bg-emerald-600';

  const joinedDate = profileRow?.created_at
    ? new Date(profileRow.created_at)
    : authUser.created_at
    ? new Date(authUser.created_at)
    : new Date();

  const joinedAt = joinedDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return {
    id: authUser.id,
    name: formattedName,
    email: authUser.email || '',
    role,
    avatarBg,
    joinedAt,
  };
}

/**
 * Registers a new user account through Supabase Cloud Auth.
 */
export async function signUpWithSupabase(
  name: string,
  email: string,
  password: string,
  role: 'citizen' | 'student' | 'researcher' = 'citizen'
): Promise<AuthResponse> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) {
    return {
      success: false,
      error: 'Supabase Cloud Backend is not connected. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    };
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName) {
    return { success: false, error: 'Please enter your full name.' };
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  try {
    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          name: cleanName,
          role,
        },
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data.user) {
      return { success: false, error: 'Registration failed. No user returned.' };
    }

    // Try to ensure the profile row exists
    try {
      await client.from('profiles').upsert({
        id: data.user.id,
        name: cleanName,
        email: cleanEmail,
        role,
        avatar_bg: 'bg-emerald-600',
        updated_at: new Date().toISOString(),
      });
    } catch {
      // Automatic trigger may have already created it
    }

    const profile = mapSupabaseUserToProfile(data.user, {
      name: cleanName,
      role,
      avatar_bg: 'bg-emerald-600',
      created_at: new Date().toISOString(),
    });

    return {
      success: true,
      user: profile,
      requiresEmailConfirmation: !data.session,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Registration network error.';
    return { success: false, error: message };
  }
}

/**
 * Signs in an existing user with email and password via Supabase.
 */
export async function signInWithSupabase(
  email: string,
  password: string
): Promise<AuthResponse> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) {
    return {
      success: false,
      error: 'Supabase Cloud Backend is not connected. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    };
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { success: false, error: 'Please enter your account password.' };
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data.user) {
      return { success: false, error: 'Sign-in failed. No user session returned.' };
    }

    // Fetch user profile from database
    let profileData: any = null;
    try {
      const { data: pData } = await client
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();
      profileData = pData;
    } catch {
      // Ignore if table fetch fails, fall back to metadata
    }

    const profile = mapSupabaseUserToProfile(data.user, profileData);
    return { success: true, user: profile };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Sign-in network error.';
    return { success: false, error: message };
  }
}

/**
 * Signs the user out of the Supabase cloud session.
 */
export async function signOutFromSupabase(): Promise<{ success: boolean; error?: string }> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) {
    return { success: true };
  }

  try {
    const { error } = await client.auth.signOut();
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Sign-out error.',
    };
  }
}

/**
 * Sends a password reset email via Supabase Auth.
 */
export async function sendPasswordResetEmail(
  email: string
): Promise<{ success: boolean; error?: string }> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) {
    return {
      success: false,
      error: 'Supabase Cloud Backend is not connected. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    };
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  try {
    const redirectUrl =
      typeof window !== 'undefined' ? window.location.origin : undefined;

    const { error } = await client.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: redirectUrl,
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Password reset request failed.',
    };
  }
}

/**
 * Retrieves the currently authenticated Supabase cloud user and profile.
 */
export async function getCurrentSupabaseUser(): Promise<UserProfile | null> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) {
    return null;
  }

  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) return null;

    let profileData: any = null;
    try {
      const { data: pData } = await client
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      profileData = pData;
    } catch {
      // Fallback
    }

    return mapSupabaseUserToProfile(user, profileData);
  } catch {
    return null;
  }
}

/**
 * Listens for Supabase authentication state changes (login, logout, token refresh).
 */
export function onSupabaseAuthStateChange(
  callback: (user: UserProfile | null) => void
): { unsubscribe: () => void } {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) {
    return { unsubscribe: () => {} };
  }

  const { data: listener } = client.auth.onAuthStateChange(
    async (_event, session) => {
      if (!session?.user) {
        callback(null);
        return;
      }

      try {
        const { data: pData } = await client
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();
        callback(mapSupabaseUserToProfile(session.user, pData));
      } catch {
        callback(mapSupabaseUserToProfile(session.user));
      }
    }
  );

  return {
    unsubscribe: () => {
      listener?.subscription.unsubscribe();
    },
  };
}
