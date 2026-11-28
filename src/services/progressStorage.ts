import type { LearningProgress } from '../types/cyberaware';
import {
  fetchCloudLearningProgress,
  saveCloudLearningProgress,
} from './cloudStorage';
import { loadSharedDb, saveSharedDb } from './sharedDb';
import { isSupabaseConfigured } from './supabaseClient';

const STORAGE_KEY = 'cyberaware_learning_progress_v1';

const DEFAULT_PROGRESS: LearningProgress = {
  reviewedThreatIds: [],
  quizAttempts: 0,
  bestQuizPercentage: null,
  lastQuizScore: null,
  checkedTipIds: [],
};

/**
 * Loads learning progress from local storage cache.
 */
export function loadLearningProgress(): LearningProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      reviewedThreatIds: Array.isArray(parsed.reviewedThreatIds)
        ? parsed.reviewedThreatIds.filter((x): x is string => typeof x === 'string')
        : [],
      quizAttempts: typeof parsed.quizAttempts === 'number' ? parsed.quizAttempts : 0,
      bestQuizPercentage:
        typeof parsed.bestQuizPercentage === 'number' ? parsed.bestQuizPercentage : null,
      lastQuizScore:
        parsed.lastQuizScore &&
        typeof parsed.lastQuizScore.correct === 'number' &&
        typeof parsed.lastQuizScore.total === 'number'
          ? parsed.lastQuizScore
          : null,
      checkedTipIds: Array.isArray(parsed.checkedTipIds)
        ? parsed.checkedTipIds.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

/**
 * Saves learning progress to local cache, shared database, and Supabase cloud.
 */
export function saveLearningProgress(
  progress: LearningProgress,
  userId?: string
): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota
  }

  // Persist to local shared database file
  if (userId) {
    void loadSharedDb().then((db) => {
      db.learningProgress[userId] = progress;
      void saveSharedDb(db);
    });
  }

  // Persist to Supabase if configured
  if (userId && isSupabaseConfigured()) {
    void saveCloudLearningProgress(userId, progress);
  }
}

/**
 * Synchronizes learning progress from Supabase cloud database to local state.
 */
export async function syncLearningProgressWithCloud(
  userId: string
): Promise<LearningProgress> {
  const local = loadLearningProgress();
  if (!isSupabaseConfigured()) {
    return local;
  }

  try {
    const cloudProgress = await fetchCloudLearningProgress(userId);
    if (cloudProgress) {
      const mergedReviewed = Array.from(
        new Set([...local.reviewedThreatIds, ...cloudProgress.reviewedThreatIds])
      );
      const mergedTips = Array.from(
        new Set([...local.checkedTipIds, ...cloudProgress.checkedTipIds])
      );
      const merged: LearningProgress = {
        reviewedThreatIds: mergedReviewed,
        checkedTipIds: mergedTips,
        quizAttempts: Math.max(local.quizAttempts, cloudProgress.quizAttempts),
        bestQuizPercentage:
          cloudProgress.bestQuizPercentage !== null
            ? Math.max(local.bestQuizPercentage ?? 0, cloudProgress.bestQuizPercentage)
            : local.bestQuizPercentage,
        lastQuizScore: cloudProgress.lastQuizScore || local.lastQuizScore,
      };

      saveLearningProgress(merged, userId);
      void saveCloudLearningProgress(userId, merged);
      return merged;
    }
  } catch (err) {
    console.warn('Could not sync learning progress with cloud:', err);
  }

  return local;
}
