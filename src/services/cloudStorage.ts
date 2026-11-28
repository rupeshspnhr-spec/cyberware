import type {
  LearningProgress,
  MessageScanRecord,
  QuizAttemptRecord,
  UrlScanRecord,
  UserHistory,
} from '../types/cyberaware';
import type { ThemeState } from './theme';
import { getSupabase, isSupabaseConfigured } from './supabaseClient';

/**
 * Persists a message scan analysis to the central Supabase PostgreSQL database.
 */
export async function saveCloudMessageScan(
  userId: string,
  record: Omit<MessageScanRecord, 'id' | 'timestamp'>
): Promise<MessageScanRecord | null> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return null;

  try {
    const { data, error } = await client
      .from('message_scans')
      .insert({
        user_id: userId,
        snippet: record.snippet,
        full_text: record.fullText,
        risk_level: record.riskLevel,
        indicative_score: record.indicativeScore,
        indicator_count: record.indicatorCount,
        summary: record.summary,
      })
      .select()
      .single();

    if (error || !data) {
      console.warn('Failed to save message scan to Supabase:', error?.message);
      return null;
    }

    return {
      id: data.id,
      timestamp: data.created_at,
      snippet: data.snippet,
      fullText: data.full_text,
      riskLevel: data.risk_level,
      indicativeScore: data.indicative_score,
      indicatorCount: data.indicator_count,
      summary: data.summary,
    };
  } catch (err) {
    console.warn('Error saving cloud message scan:', err);
    return null;
  }
}

/**
 * Persists a URL scan analysis to the central Supabase PostgreSQL database.
 */
export async function saveCloudUrlScan(
  userId: string,
  record: Omit<UrlScanRecord, 'id' | 'timestamp'>
): Promise<UrlScanRecord | null> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return null;

  try {
    const { data, error } = await client
      .from('url_scans')
      .insert({
        user_id: userId,
        url: record.url,
        hostname: record.hostname,
        risk_level: record.riskLevel,
        indicative_score: record.indicativeScore,
        explanation: record.explanation,
      })
      .select()
      .single();

    if (error || !data) {
      console.warn('Failed to save url scan to Supabase:', error?.message);
      return null;
    }

    return {
      id: data.id,
      timestamp: data.created_at,
      url: data.url,
      hostname: data.hostname,
      riskLevel: data.risk_level,
      indicativeScore: data.indicative_score,
      explanation: data.explanation,
    };
  } catch (err) {
    console.warn('Error saving cloud url scan:', err);
    return null;
  }
}

/**
 * Persists a quiz assessment attempt to the central Supabase PostgreSQL database.
 */
export async function saveCloudQuizAttempt(
  userId: string,
  record: Omit<QuizAttemptRecord, 'id' | 'timestamp'>
): Promise<QuizAttemptRecord | null> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return null;

  try {
    const { data, error } = await client
      .from('quiz_attempts')
      .insert({
        user_id: userId,
        score: record.score,
        total: record.total,
        percentage: record.percentage,
        difficulty: record.difficulty || 'All Scenarios',
      })
      .select()
      .single();

    if (error || !data) {
      console.warn('Failed to save quiz attempt to Supabase:', error?.message);
      return null;
    }

    return {
      id: data.id,
      timestamp: data.created_at,
      score: data.score,
      total: data.total,
      percentage: Number(data.percentage),
      difficulty: data.difficulty,
    };
  } catch (err) {
    console.warn('Error saving cloud quiz attempt:', err);
    return null;
  }
}

/**
 * Fetches all scans and test results for a given user from Supabase.
 */
export async function fetchCloudUserHistory(
  userId: string
): Promise<UserHistory | null> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return null;

  try {
    const [msgRes, urlRes, quizRes] = await Promise.all([
      client
        .from('message_scans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50),
      client
        .from('url_scans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50),
      client
        .from('quiz_attempts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

    const messageScans: MessageScanRecord[] = (msgRes.data || []).map((m: any) => ({
      id: m.id,
      timestamp: m.created_at,
      snippet: m.snippet,
      fullText: m.full_text,
      riskLevel: m.risk_level,
      indicativeScore: m.indicative_score,
      indicatorCount: m.indicator_count,
      summary: m.summary,
    }));

    const urlScans: UrlScanRecord[] = (urlRes.data || []).map((u: any) => ({
      id: u.id,
      timestamp: u.created_at,
      url: u.url,
      hostname: u.hostname,
      riskLevel: u.risk_level,
      indicativeScore: u.indicative_score,
      explanation: u.explanation,
    }));

    const quizAttempts: QuizAttemptRecord[] = (quizRes.data || []).map((q: any) => ({
      id: q.id,
      timestamp: q.created_at,
      score: q.score,
      total: q.total,
      percentage: Number(q.percentage),
      difficulty: q.difficulty,
    }));

    return {
      messageScans,
      urlScans,
      quizAttempts,
    };
  } catch (err) {
    console.warn('Error fetching cloud user history:', err);
    return null;
  }
}

/**
 * Deletes a single history record from Supabase.
 */
export async function deleteCloudHistoryItem(
  userId: string,
  type: 'message' | 'url' | 'quiz',
  itemId: string
): Promise<boolean> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return false;

  try {
    const table =
      type === 'message'
        ? 'message_scans'
        : type === 'url'
        ? 'url_scans'
        : 'quiz_attempts';

    const { error } = await client
      .from(table)
      .delete()
      .eq('id', itemId)
      .eq('user_id', userId);

    return !error;
  } catch {
    return false;
  }
}

/**
 * Deletes all scan and test records for the authenticated user from Supabase.
 */
export async function clearCloudUserHistory(userId: string): Promise<boolean> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return false;

  try {
    await Promise.all([
      client.from('message_scans').delete().eq('user_id', userId),
      client.from('url_scans').delete().eq('user_id', userId),
      client.from('quiz_attempts').delete().eq('user_id', userId),
    ]);
    return true;
  } catch {
    return false;
  }
}

/**
 * Saves user theme preferences (dark/light mode and background option) to Supabase.
 */
export async function saveCloudUserPreferences(
  userId: string,
  theme: ThemeState
): Promise<boolean> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return false;

  try {
    const { error } = await client.from('user_preferences').upsert({
      user_id: userId,
      theme_mode: theme.mode,
      theme_bg: theme.bgOption,
      updated_at: new Date().toISOString(),
    });

    return !error;
  } catch {
    return false;
  }
}

/**
 * Fetches user theme preferences from Supabase.
 */
export async function fetchCloudUserPreferences(
  userId: string
): Promise<ThemeState | null> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return null;

  try {
    const { data, error } = await client
      .from('user_preferences')
      .select('theme_mode, theme_bg')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return null;

    return {
      mode: (data.theme_mode as 'light' | 'dark') || 'dark',
      bgOption: (data.theme_bg as any) || 'slate',
    };
  } catch {
    return null;
  }
}

/**
 * Saves educational learning progress (threat modules, checked tips, quiz summary) to Supabase.
 */
export async function saveCloudLearningProgress(
  userId: string,
  progress: LearningProgress
): Promise<boolean> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return false;

  try {
    const { error } = await client.from('learning_progress').upsert({
      user_id: userId,
      reviewed_threat_ids: progress.reviewedThreatIds,
      checked_tip_ids: progress.checkedTipIds,
      quiz_attempts: progress.quizAttempts,
      best_quiz_percentage: progress.bestQuizPercentage,
      last_quiz_score: progress.lastQuizScore,
      updated_at: new Date().toISOString(),
    });

    return !error;
  } catch {
    return false;
  }
}

/**
 * Fetches educational learning progress for the user from Supabase.
 */
export async function fetchCloudLearningProgress(
  userId: string
): Promise<LearningProgress | null> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) return null;

  try {
    const { data, error } = await client
      .from('learning_progress')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return null;

    return {
      reviewedThreatIds: Array.isArray(data.reviewed_threat_ids)
        ? data.reviewed_threat_ids
        : [],
      checkedTipIds: Array.isArray(data.checked_tip_ids)
        ? data.checked_tip_ids
        : [],
      quizAttempts: typeof data.quiz_attempts === 'number' ? data.quiz_attempts : 0,
      bestQuizPercentage:
        typeof data.best_quiz_percentage === 'number'
          ? data.best_quiz_percentage
          : null,
      lastQuizScore: data.last_quiz_score || null,
    };
  } catch {
    return null;
  }
}

/**
 * Subscribes to Supabase Realtime channel for live synchronization across
 * website and desktop application instances.
 */
export function subscribeToUserCloudChanges(
  userId: string,
  onDataChange: (event: {
    table: string;
    eventType: string;
    payload: any;
  }) => void
): { unsubscribe: () => void } {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) {
    return { unsubscribe: () => {} };
  }

  const channel = client
    .channel(`realtime_cyberaware_${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'message_scans',
        filter: `user_id=eq.${userId}`,
      },
      (payload) =>
        onDataChange({ table: 'message_scans', eventType: payload.eventType, payload })
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'url_scans',
        filter: `user_id=eq.${userId}`,
      },
      (payload) =>
        onDataChange({ table: 'url_scans', eventType: payload.eventType, payload })
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'quiz_attempts',
        filter: `user_id=eq.${userId}`,
      },
      (payload) =>
        onDataChange({ table: 'quiz_attempts', eventType: payload.eventType, payload })
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'learning_progress',
        filter: `user_id=eq.${userId}`,
      },
      (payload) =>
        onDataChange({ table: 'learning_progress', eventType: payload.eventType, payload })
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_preferences',
        filter: `user_id=eq.${userId}`,
      },
      (payload) =>
        onDataChange({ table: 'user_preferences', eventType: payload.eventType, payload })
    )
    .subscribe();

  return {
    unsubscribe: () => {
      client.removeChannel(channel);
    },
  };
}

/**
 * Migrates local storage data into Supabase if cloud history is currently empty,
 * ensuring no scans or progress are lost during transition.
 */
export async function migrateLocalDataToCloud(
  userId: string
): Promise<{ migratedScans: number; migratedQuizzes: number }> {
  const client = getSupabase();
  if (!client || !isSupabaseConfigured()) {
    return { migratedScans: 0, migratedQuizzes: 0 };
  }

  try {
    // 1. Check if user already has cloud history
    const existingCloud = await fetchCloudUserHistory(userId);
    const hasExistingScans =
      (existingCloud?.messageScans.length ?? 0) > 0 ||
      (existingCloud?.urlScans.length ?? 0) > 0 ||
      (existingCloud?.quizAttempts.length ?? 0) > 0;

    let migratedScans = 0;
    let migratedQuizzes = 0;

    // Read local storage history
    const localHistoryKey = `cyberaware_history_${userId}`;
    const rawLocalHistory = typeof window !== 'undefined' ? window.localStorage.getItem(localHistoryKey) : null;

    if (rawLocalHistory) {
      try {
        const localData = JSON.parse(rawLocalHistory) as UserHistory;
        
        // Migrate message scans if not present
        if (localData.messageScans?.length > 0 && (!hasExistingScans || existingCloud?.messageScans.length === 0)) {
          for (const msg of localData.messageScans) {
            await saveCloudMessageScan(userId, {
              snippet: msg.snippet,
              fullText: msg.fullText,
              riskLevel: msg.riskLevel,
              indicativeScore: msg.indicativeScore,
              indicatorCount: msg.indicatorCount,
              summary: msg.summary,
            });
            migratedScans++;
          }
        }

        // Migrate url scans if not present
        if (localData.urlScans?.length > 0 && (!hasExistingScans || existingCloud?.urlScans.length === 0)) {
          for (const url of localData.urlScans) {
            await saveCloudUrlScan(userId, {
              url: url.url,
              hostname: url.hostname,
              riskLevel: url.riskLevel,
              indicativeScore: url.indicativeScore,
              explanation: url.explanation,
            });
            migratedScans++;
          }
        }

        // Migrate quiz attempts if not present
        if (localData.quizAttempts?.length > 0 && (!hasExistingScans || existingCloud?.quizAttempts.length === 0)) {
          for (const q of localData.quizAttempts) {
            await saveCloudQuizAttempt(userId, {
              score: q.score,
              total: q.total,
              percentage: q.percentage,
              difficulty: q.difficulty,
            });
            migratedQuizzes++;
          }
        }
      } catch (e) {
        console.warn('Failed parsing local history for migration:', e);
      }
    }

    // Also migrate local learning progress if cloud has none
    const existingCloudProgress = await fetchCloudLearningProgress(userId);
    const rawProgress = typeof window !== 'undefined' ? window.localStorage.getItem('cyberaware_learning_progress_v1') : null;
    if (rawProgress && (!existingCloudProgress || existingCloudProgress.reviewedThreatIds.length === 0)) {
      try {
        const localProg = JSON.parse(rawProgress) as LearningProgress;
        await saveCloudLearningProgress(userId, localProg);
      } catch {
        // Ignore
      }
    }

    return { migratedScans, migratedQuizzes };
  } catch (err) {
    console.warn('Migration to cloud encountered an issue:', err);
    return { migratedScans: 0, migratedQuizzes: 0 };
  }
}
