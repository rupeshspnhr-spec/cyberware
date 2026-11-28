import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastContainer, type ToastItem } from './components/Toast';
import { THREAT_CATEGORIES } from './data/threats';
import { AboutPage } from './pages/AboutPage';
import { EmergencyPage } from './pages/EmergencyPage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { MessageAnalyserPage } from './pages/MessageAnalyserPage';
import { QuizPage } from './pages/QuizPage';
import { ThreatLibraryPage } from './pages/ThreatLibraryPage';
import { UrlCheckerPage } from './pages/UrlCheckerPage';
import {
  addQuizAttemptToHistory,
  getCurrentUser,
  logoutUser,
  syncLocalCacheWithSharedDatabase,
  syncUserHistoryWithCloud,
} from './services/authStorage';
import {
  fetchCloudUserPreferences,
  saveCloudUserPreferences,
  subscribeToUserCloudChanges,
} from './services/cloudStorage';
import {
  loadLearningProgress,
  saveLearningProgress,
  syncLearningProgressWithCloud,
} from './services/progressStorage';
import {
  getCurrentSupabaseUser,
  onSupabaseAuthStateChange,
} from './services/supabaseAuth';
import { isSupabaseConfigured } from './services/supabaseClient';
import {
  applyThemeToDocument,
  getInitialTheme,
  type ThemeState,
} from './services/theme';
import type { LearningProgress, PageId, UserProfile } from './types/cyberaware';

const VALID_PAGES: PageId[] = [
  'home',
  'threats',
  'analyser',
  'url-checker',
  'quiz',
  'emergency',
  'about',
  'history',
];

function getInitialPage(): PageId {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [selectedThreatId, setSelectedThreatId] = useState<string>(
    THREAT_CATEGORIES[0].id
  );
  const [prefillMessage, setPrefillMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState<LearningProgress>(() =>
    loadLearningProgress()
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [theme, setTheme] = useState<ThemeState>(getInitialTheme);
  const [user, setUser] = useState<UserProfile | null>(() => getCurrentUser());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const toastCounter = useRef(1);

  // Apply theme classes and attributes to DOM
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  // Synchronize hash routing
  useEffect(() => {
    void syncLocalCacheWithSharedDatabase();
    const handleHashChange = () => {
      const next = getInitialPage();
      setActivePage(next);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Listen for Supabase Authentication State changes
  useEffect(() => {
    if (isSupabaseConfigured()) {
      void getCurrentSupabaseUser().then((authUser) => {
        if (authUser) {
          setUser(authUser);
        }
      });

      const { unsubscribe } = onSupabaseAuthStateChange((authUser) => {
        if (authUser) {
          setUser(authUser);
        }
      });
      return () => unsubscribe();
    }
  }, []);

  // Listen for Realtime Cloud updates across Web and Desktop
  useEffect(() => {
    if (!user || !isSupabaseConfigured()) return;

    // Initial fetch of user's cloud preferences and learning progress
    void syncUserHistoryWithCloud(user.id);
    void syncLearningProgressWithCloud(user.id).then((cloudProg) => {
      setProgress(cloudProg);
    });
    void fetchCloudUserPreferences(user.id).then((cloudTheme) => {
      if (cloudTheme) {
        setTheme(cloudTheme);
      }
    });

    // Realtime Postgres subscription
    const { unsubscribe } = subscribeToUserCloudChanges(user.id, (change) => {
      if (
        change.table === 'message_scans' ||
        change.table === 'url_scans' ||
        change.table === 'quiz_attempts'
      ) {
        void syncUserHistoryWithCloud(user.id);
      } else if (change.table === 'learning_progress') {
        void syncLearningProgressWithCloud(user.id).then((cloudProg) => {
          setProgress(cloudProg);
        });
      } else if (change.table === 'user_preferences') {
        void fetchCloudUserPreferences(user.id).then((cloudTheme) => {
          if (cloudTheme) {
            setTheme(cloudTheme);
          }
        });
      }
    });

    return () => unsubscribe();
  }, [user]);

  const notify = useCallback(
    (message: string, tone: 'success' | 'info' = 'info') => {
      const id = toastCounter.current++;
      setToasts([{ id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2600);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((page: PageId) => {
    setActivePage(page);
    setToasts([]);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', `#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openThreat = useCallback(
    (threatId: string) => {
      setSelectedThreatId(threatId);
      navigate('threats');
    },
    [navigate]
  );

  const handleAnalysePrefill = useCallback(
    (messageText: string) => {
      setPrefillMessage(messageText);
      navigate('analyser');
    },
    [navigate]
  );

  const consumePrefill = useCallback(() => {
    setPrefillMessage(null);
  }, []);

  const handleToggleReviewed = useCallback(
    (threatId: string) => {
      setProgress((prev) => {
        const exists = prev.reviewedThreatIds.includes(threatId);
        const reviewedThreatIds = exists
          ? prev.reviewedThreatIds.filter((id) => id !== threatId)
          : [...prev.reviewedThreatIds, threatId];
        const updated = { ...prev, reviewedThreatIds };
        saveLearningProgress(updated, user?.id);
        notify(
          exists
            ? 'Removed module from reviewed list.'
            : 'Marked threat module as reviewed.',
          exists ? 'info' : 'success'
        );
        return updated;
      });
    },
    [notify, user]
  );

  const handleCompleteQuiz = useCallback(
    (correct: number, total: number) => {
      const pct = total === 0 ? 0 : Math.round((correct / total) * 100);
      setProgress((prev) => {
        const updated: LearningProgress = {
          ...prev,
          quizAttempts: prev.quizAttempts + 1,
          bestQuizPercentage:
            prev.bestQuizPercentage === null
              ? pct
              : Math.max(prev.bestQuizPercentage, pct),
          lastQuizScore: { correct, total },
        };
        saveLearningProgress(updated, user?.id);
        return updated;
      });

      if (user) {
        addQuizAttemptToHistory(user.id, {
          score: correct,
          total,
          percentage: pct,
          difficulty: 'All Scenarios',
        });
      }
    },
    [user]
  );

  const handleThemeChange = useCallback(
    (newTheme: ThemeState) => {
      setTheme(newTheme);
      if (user && isSupabaseConfigured()) {
        void saveCloudUserPreferences(user.id, newTheme);
      }
    },
    [user]
  );

  const handleAuthSuccess = useCallback(
    (authenticatedUser: UserProfile, message: string) => {
      setUser(authenticatedUser);
      notify(message, 'success');
    },
    [notify]
  );

  const handleSignOut = useCallback(() => {
    logoutUser();
    setUser(null);
    notify('Signed out of your account.', 'info');
    if (activePage === 'history') {
      navigate('home');
    }
  }, [activePage, navigate, notify]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink-primary transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-emerald-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#06110D]"
      >
        Skip to main content
      </a>

      <Navbar
        activePage={activePage}
        onNavigate={navigate}
        theme={theme}
        onThemeChange={handleThemeChange}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      <main id="main-content" className="flex-1">
        {activePage === 'home' && (
          <HomePage
            progress={progress}
            onNavigate={navigate}
            onOpenThreat={openThreat}
            onAnalysePrefill={handleAnalysePrefill}
          />
        )}
        {activePage === 'threats' && (
          <ThreatLibraryPage
            selectedThreatId={selectedThreatId}
            reviewedThreatIds={progress.reviewedThreatIds}
            onSelectThreat={setSelectedThreatId}
            onToggleReviewed={handleToggleReviewed}
            onNavigate={navigate}
            onAnalysePrefill={handleAnalysePrefill}
          />
        )}
        {activePage === 'analyser' && (
          <MessageAnalyserPage
            prefillMessage={prefillMessage}
            onConsumePrefill={consumePrefill}
            onNavigate={navigate}
            onNotify={notify}
            user={user}
          />
        )}
        {activePage === 'url-checker' && (
          <UrlCheckerPage
            onNavigate={navigate}
            onNotify={notify}
            user={user}
          />
        )}
        {activePage === 'quiz' && (
          <QuizPage
            progress={progress}
            onCompleteQuiz={handleCompleteQuiz}
            onOpenThreat={openThreat}
            onNotify={notify}
          />
        )}
        {activePage === 'emergency' && <EmergencyPage onNotify={notify} />}
        {activePage === 'about' && <AboutPage onNavigate={navigate} />}
        {activePage === 'history' && (
          <HistoryPage
            user={user}
            onOpenAuth={() => setAuthModalOpen(true)}
            onNavigate={navigate}
            onAnalyseMessage={handleAnalysePrefill}
            onNotify={notify}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
