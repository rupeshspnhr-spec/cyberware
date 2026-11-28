import type {
  MessageScanRecord,
  QuizAttemptRecord,
  UrlScanRecord,
  UserHistory,
  UserProfile,
} from '../types/cyberaware';
import {
  clearCloudUserHistory,
  deleteCloudHistoryItem,
  fetchCloudUserHistory,
  migrateLocalDataToCloud,
  saveCloudMessageScan,
  saveCloudQuizAttempt,
  saveCloudUrlScan,
} from './cloudStorage';
import {
  loadSharedDb,
  saveSharedDb,
  type SharedDatabase,
} from './sharedDb';
import {
  signInWithSupabase,
  signOutFromSupabase,
  signUpWithSupabase,
} from './supabaseAuth';
import { isSupabaseConfigured } from './supabaseClient';

const CURRENT_USER_KEY = 'cyberaware_current_user_v1';
const REGISTERED_USERS_KEY = 'cyberaware_registered_users_v1';
const USER_HISTORY_PREFIX = 'cyberaware_history_';

export const DEMO_USERS: UserProfile[] = [
  {
    id: 'user_aditi_sharma',
    name: 'Aditi Sharma',
    email: 'aditi.sharma@cyberaware.in',
    role: 'citizen',
    avatarBg: 'bg-emerald-600',
    joinedAt: 'November 2026',
  },
  {
    id: 'user_rahul_kumar',
    name: 'Rahul Kumar',
    email: 'rahul.k@dsce.edu.in',
    role: 'student',
    avatarBg: 'bg-indigo-600',
    joinedAt: 'October 2026',
  },
];

const INITIAL_DEMO_HISTORY: Record<string, UserHistory> = {
  user_aditi_sharma: {
    messageScans: [
      {
        id: 'msg-rec-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
        snippet: 'URGENT: Dear Customer, your bank account will be suspended within 2 hours...',
        fullText:
          'URGENT: Dear Customer, your bank account will be suspended within 2 hours because your PAN KYC has expired. Update immediately at http://bit.ly/bank-kyc-update-in and verify with your OTP.',
        riskLevel: 'HIGH',
        indicativeScore: 88,
        indicatorCount: 3,
        summary: 'Impersonation of bank KYC deadline coercion and OTP phishing attempt.',
      },
      {
        id: 'msg-rec-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
        snippet: 'Congratulations! You are selected for YouTube Video Liking work from home...',
        fullText:
          'Congratulations! You are selected for Part-time YouTube video liking task. Earn Rs. 2,500 daily. Join Telegram @QuickTaskWork and pay Rs. 499 registration fee.',
        riskLevel: 'HIGH',
        indicativeScore: 82,
        indicatorCount: 3,
        summary: 'Prepaid task recruitment scam requiring upfront registration deposit.',
      },
      {
        id: 'msg-rec-3',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
        snippet: 'Hi Mom, are we meeting for dinner at 8pm? Let me know.',
        fullText: 'Hi Mom, are we meeting for dinner at 8pm? Let me know.',
        riskLevel: 'LOW',
        indicativeScore: 0,
        indicatorCount: 0,
        summary: 'No suspicious indicators or coercive urgency triggers detected.',
      },
    ],
    urlScans: [
      {
        id: 'url-rec-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
        url: 'http://bit.ly/bank-kyc-update-in',
        hostname: 'bit.ly',
        riskLevel: 'MEDIUM',
        indicativeScore: 50,
        explanation: 'Shortened redirect link masking actual destination web server.',
      },
      {
        id: 'url-rec-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
        url: 'https://sbi-netbanking-kyc-portal.top/login.php',
        hostname: 'sbi-netbanking-kyc-portal.top',
        riskLevel: 'HIGH',
        indicativeScore: 90,
        explanation: 'Deceptive bank impersonation subdomain with untrusted top-level domain (.top).',
      },
      {
        id: 'url-rec-3',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        url: 'https://cybercrime.gov.in',
        hostname: 'cybercrime.gov.in',
        riskLevel: 'LOW',
        indicativeScore: 5,
        explanation: 'Legitimate Government of India National Cyber Crime Portal (.gov.in).',
      },
    ],
    quizAttempts: [
      {
        id: 'quiz-rec-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
        score: 9,
        total: 10,
        percentage: 90,
        difficulty: 'All Scenarios',
      },
      {
        id: 'quiz-rec-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
        score: 7,
        total: 10,
        percentage: 70,
        difficulty: 'Standard',
      },
    ],
  },
};

/**
 * Synchronizes local storage cache with the common shared database file
 * (~/.cyberaware/shared_database.json) across Website and Windows Desktop App.
 */
export async function syncLocalCacheWithSharedDatabase(): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    const shared: SharedDatabase = await loadSharedDb();
    if (!shared || !Array.isArray(shared.users)) return;

    // 1. Synchronize Registered Users
    const rawLocalUsers = window.localStorage.getItem(REGISTERED_USERS_KEY);
    const localUsers: UserProfile[] = rawLocalUsers ? JSON.parse(rawLocalUsers) : [];

    let localModified = false;
    let sharedModified = false;

    // Pull from shared to local
    for (const u of shared.users) {
      if (!localUsers.some((l) => l.email.toLowerCase() === u.email.toLowerCase())) {
        localUsers.push(u);
        localModified = true;
      }
    }

    // Push from local to shared
    for (const u of localUsers) {
      if (!shared.users.some((s) => s.email.toLowerCase() === u.email.toLowerCase())) {
        shared.users.push(u);
        sharedModified = true;
      }
    }

    if (localModified) {
      window.localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(localUsers));
    }

    // 2. Synchronize Histories
    for (const [userId, hist] of Object.entries(shared.histories || {})) {
      const localKey = `${USER_HISTORY_PREFIX}${userId}`;
      const existing = window.localStorage.getItem(localKey);
      if (!existing && hist) {
        window.localStorage.setItem(localKey, JSON.stringify(hist));
      }
    }

    if (sharedModified) {
      void saveSharedDb(shared);
    }
  } catch (err) {
    console.warn('Failed syncing with shared database file:', err);
  }
}

// Automatically sync shared database on initialization
if (typeof window !== 'undefined') {
  void syncLocalCacheWithSharedDatabase();
}

export function getCurrentUser(): UserProfile | null {
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function setCurrentUser(user: UserProfile | null): void {
  try {
    if (!user) {
      window.localStorage.removeItem(CURRENT_USER_KEY);
    } else {
      window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage issues
  }
}

export function getRegisteredUsers(): UserProfile[] {
  try {
    const raw = window.localStorage.getItem(REGISTERED_USERS_KEY);
    const customUsers: UserProfile[] = raw ? JSON.parse(raw) : [];
    return [...DEMO_USERS, ...customUsers];
  } catch {
    return DEMO_USERS;
  }
}

/**
 * Synchronous local sign-in fallback.
 * Strictly verifies whether the account exists; if NOT registered, it returns an explicit error
 * directing the user to create an account rather than auto-registering with an incorrect name.
 */
export function loginUser(
  email: string,
  _password?: string
): { success: boolean; user?: UserProfile; error?: string; isUnregistered?: boolean } {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  const allUsers = getRegisteredUsers();
  const existing = allUsers.find((u) => u.email.toLowerCase() === cleanEmail);

  if (existing) {
    setCurrentUser(existing);
    return { success: true, user: existing };
  }

  // Account not found: return explicit error prompting the user to create an account
  return {
    success: false,
    error: 'No account found with this email address. Please verify your email or click "Create Account" below to register.',
    isUnregistered: true,
  };
}

/**
 * Universal async login:
 * 1. Checks Supabase Cloud Auth when configured.
 * 2. Checks local/shared accounts and demo users.
 * If the account does not exist, returns an informative error guiding the user to Create Account.
 */
export async function loginUserAsync(
  email: string,
  password?: string
): Promise<{ success: boolean; user?: UserProfile; error?: string; isUnregistered?: boolean }> {
  const cleanEmail = email.trim().toLowerCase();

  // First sync latest accounts from shared database (in case account was registered on other interface)
  await syncLocalCacheWithSharedDatabase();

  const isDemo = DEMO_USERS.some((u) => u.email.toLowerCase() === cleanEmail);

  if (isSupabaseConfigured() && !isDemo && password) {
    const res = await signInWithSupabase(cleanEmail, password);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      void syncUserHistoryWithCloud(res.user.id);
      void migrateLocalDataToCloud(res.user.id);
      return { success: true, user: res.user };
    }
    const isUnreg =
      res.error?.toLowerCase().includes('invalid') ||
      res.error?.toLowerCase().includes('not found') ||
      res.error?.toLowerCase().includes('user');

    return {
      success: false,
      error: isUnreg
        ? 'Account not found or password incorrect. If you have not registered yet, please click "Create Account" below.'
        : (res.error || 'Sign-in failed.'),
      isUnregistered: isUnreg,
    };
  }

  return loginUser(cleanEmail, password);
}

/**
 * Synchronous local registration fallback.
 * Creates account with exact requested name and saves to shared database.
 */
export function registerUser(
  name: string,
  email: string,
  _password?: string,
  role: 'citizen' | 'student' | 'researcher' = 'citizen'
): { success: boolean; user?: UserProfile; error?: string } {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName) {
    return { success: false, error: 'Please enter your full name.' };
  }
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  const allUsers = getRegisteredUsers();
  if (allUsers.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return {
      success: false,
      error: 'An account with this email already exists. Please sign in.',
    };
  }

  const newUser: UserProfile = {
    id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: cleanName,
    email: cleanEmail,
    role,
    avatarBg: 'bg-emerald-600',
    joinedAt: new Date().toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    }),
  };

  try {
    const raw = window.localStorage.getItem(REGISTERED_USERS_KEY);
    const customUsers: UserProfile[] = raw ? JSON.parse(raw) : [];
    customUsers.push(newUser);
    window.localStorage.setItem(
      REGISTERED_USERS_KEY,
      JSON.stringify(customUsers)
    );
  } catch {
    // Ignore
  }

  setCurrentUser(newUser);

  // Sync new user to shared database (~/.cyberaware/shared_database.json)
  void loadSharedDb().then((db) => {
    if (!db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      db.users.push(newUser);
      void saveSharedDb(db);
    }
  });

  return { success: true, user: newUser };
}

/**
 * Universal async registration: creates account in Supabase Cloud Auth when configured,
 * or saves to shared multi-platform database.
 */
export async function registerUserAsync(
  name: string,
  email: string,
  password?: string,
  role: 'citizen' | 'student' | 'researcher' = 'citizen'
): Promise<{ success: boolean; user?: UserProfile; error?: string; requiresEmailConfirmation?: boolean }> {
  if (isSupabaseConfigured() && password) {
    const res = await signUpWithSupabase(name, email, password, role);
    if (res.success && res.user) {
      setCurrentUser(res.user);
      void migrateLocalDataToCloud(res.user.id);
      return res;
    }
    return res;
  }

  return registerUser(name, email, password, role);
}

export function logoutUser(): void {
  void signOutFromSupabase();
  setCurrentUser(null);
}

/**
 * Returns cached local history synchronously for zero-latency UI rendering.
 */
export function getUserHistory(userId: string): UserHistory {
  try {
    const key = `${USER_HISTORY_PREFIX}${userId}`;
    const raw = window.localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as UserHistory;
    }

    if (INITIAL_DEMO_HISTORY[userId]) {
      const seeded = INITIAL_DEMO_HISTORY[userId];
      window.localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }

    return {
      messageScans: [],
      urlScans: [],
      quizAttempts: [],
    };
  } catch {
    return {
      messageScans: [],
      urlScans: [],
      quizAttempts: [],
    };
  }
}

export function saveUserHistory(userId: string, history: UserHistory): void {
  try {
    const key = `${USER_HISTORY_PREFIX}${userId}`;
    window.localStorage.setItem(key, JSON.stringify(history));

    // Also persist in the shared database file for cross-interface synchronization
    void loadSharedDb().then((db) => {
      db.histories[userId] = history;
      void saveSharedDb(db);
    });
  } catch {
    // Ignore storage quota
  }
}

/**
 * Synchronizes history with Supabase cloud database, updating local cache.
 */
export async function syncUserHistoryWithCloud(userId: string): Promise<UserHistory> {
  const localHistory = getUserHistory(userId);
  if (!isSupabaseConfigured()) {
    return localHistory;
  }

  try {
    const cloudHistory = await fetchCloudUserHistory(userId);
    if (cloudHistory) {
      saveUserHistory(userId, cloudHistory);
      return cloudHistory;
    }
  } catch (err) {
    console.warn('Could not sync user history with Supabase:', err);
  }

  return localHistory;
}

/**
 * Records a message scan locally, syncs to shared multi-platform database,
 * and synchronizes to Supabase cloud if active.
 */
export function addMessageScanToHistory(
  userId: string,
  record: Omit<MessageScanRecord, 'id' | 'timestamp'>
): MessageScanRecord {
  const history = getUserHistory(userId);
  const newEntry: MessageScanRecord = {
    ...record,
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
  };

  history.messageScans.unshift(newEntry);
  if (history.messageScans.length > 50) {
    history.messageScans = history.messageScans.slice(0, 50);
  }
  saveUserHistory(userId, history);

  // Sync to Supabase in the background
  if (isSupabaseConfigured()) {
    void saveCloudMessageScan(userId, record).then((cloudRecord) => {
      if (cloudRecord) {
        newEntry.id = cloudRecord.id;
        saveUserHistory(userId, history);
      }
    });
  }

  return newEntry;
}

/**
 * Records a URL scan locally, syncs to shared multi-platform database,
 * and synchronizes to Supabase cloud if active.
 */
export function addUrlScanToHistory(
  userId: string,
  record: Omit<UrlScanRecord, 'id' | 'timestamp'>
): UrlScanRecord {
  const history = getUserHistory(userId);
  const newEntry: UrlScanRecord = {
    ...record,
    id: `url_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
  };

  history.urlScans.unshift(newEntry);
  if (history.urlScans.length > 50) {
    history.urlScans = history.urlScans.slice(0, 50);
  }
  saveUserHistory(userId, history);

  // Sync to Supabase in the background
  if (isSupabaseConfigured()) {
    void saveCloudUrlScan(userId, record).then((cloudRecord) => {
      if (cloudRecord) {
        newEntry.id = cloudRecord.id;
        saveUserHistory(userId, history);
      }
    });
  }

  return newEntry;
}

/**
 * Records a quiz attempt locally, syncs to shared multi-platform database,
 * and synchronizes to Supabase cloud if active.
 */
export function addQuizAttemptToHistory(
  userId: string,
  record: Omit<QuizAttemptRecord, 'id' | 'timestamp'>
): QuizAttemptRecord {
  const history = getUserHistory(userId);
  const newEntry: QuizAttemptRecord = {
    ...record,
    id: `quiz_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
  };

  history.quizAttempts.unshift(newEntry);
  if (history.quizAttempts.length > 50) {
    history.quizAttempts = history.quizAttempts.slice(0, 50);
  }
  saveUserHistory(userId, history);

  // Sync to Supabase in the background
  if (isSupabaseConfigured()) {
    void saveCloudQuizAttempt(userId, record).then((cloudRecord) => {
      if (cloudRecord) {
        newEntry.id = cloudRecord.id;
        saveUserHistory(userId, history);
      }
    });
  }

  return newEntry;
}

export function deleteHistoryItem(
  userId: string,
  type: 'message' | 'url' | 'quiz',
  itemId: string
): void {
  const history = getUserHistory(userId);
  if (type === 'message') {
    history.messageScans = history.messageScans.filter((i) => i.id !== itemId);
  } else if (type === 'url') {
    history.urlScans = history.urlScans.filter((i) => i.id !== itemId);
  } else if (type === 'quiz') {
    history.quizAttempts = history.quizAttempts.filter((i) => i.id !== itemId);
  }
  saveUserHistory(userId, history);

  // Sync deletion to Supabase
  if (isSupabaseConfigured()) {
    void deleteCloudHistoryItem(userId, type, itemId);
  }
}

export function clearUserHistory(userId: string): void {
  const empty: UserHistory = {
    messageScans: [],
    urlScans: [],
    quizAttempts: [],
  };
  saveUserHistory(userId, empty);

  // Sync clear to Supabase
  if (isSupabaseConfigured()) {
    void clearCloudUserHistory(userId);
  }
}
