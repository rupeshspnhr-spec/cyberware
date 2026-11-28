import { useState, useEffect } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  FileSearch,
  GraduationCap,
  HardDrive,
  History,
  Link2,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import {
  clearUserHistory,
  deleteHistoryItem,
  getUserHistory,
  syncUserHistoryWithCloud,
} from '../services/authStorage';
import { isSupabaseConfigured } from '../services/supabaseClient';
import type {
  PageId,
  RiskLevel,
  UserHistory,
  UserProfile,
} from '../types/cyberaware';

interface HistoryPageProps {
  user: UserProfile | null;
  onOpenAuth: () => void;
  onNavigate: (page: PageId) => void;
  onAnalyseMessage: (text: string) => void;
  onNotify: (message: string, tone?: 'success' | 'info') => void;
}

type FilterTab = 'all' | 'messages' | 'urls' | 'quizzes';

export function HistoryPage({
  user,
  onOpenAuth,
  onNavigate,
  onAnalyseMessage,
  onNotify,
}: HistoryPageProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [historyKey, setHistoryKey] = useState(0); // Trigger re-render on mutation
  const [isSyncing, setIsSyncing] = useState(false);

  // Automatically synchronize with Supabase Cloud when user opens History
  useEffect(() => {
    if (user && isSupabaseConfigured()) {
      setIsSyncing(true);
      void syncUserHistoryWithCloud(user.id)
        .then(() => {
          setHistoryKey((prev) => prev + 1);
        })
        .finally(() => {
          setIsSyncing(false);
        });
    }
  }, [user?.id]);

  if (!user) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#212B38] bg-[#10151C] p-8 text-center shadow-lg sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-500 shadow-xs">
            <Lock className="h-7 w-7" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold text-[#EEF2F6] sm:text-3xl">
            Customer Security History &amp; Audit Trail
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#9AA7B8]">
            Sign in to access your personal record of suspicious message analyses,
            URL safety evaluations, and quiz performance.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-[#06110D] shadow-sm transition-all hover:bg-emerald-400 active:scale-95"
            >
              <User className="h-4 w-4" />
              <span>Sign In / Create Account</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analyser')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2F3D4F] bg-[#161D26] px-5 py-2.5 text-sm font-semibold text-[#EEF2F6] transition-colors hover:border-[#42556E]"
            >
              <span>Scan as Guest</span>
              <ArrowRight className="h-4 w-4 text-[#9AA7B8]" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#212B38] pt-8 text-left sm:grid-cols-3">
            <div className="rounded-xl border border-[#212B38] bg-[#0B0F14] p-4">
              <ShieldCheck className="h-5 w-5 text-emerald-400 mb-2" />
              <p className="text-xs font-semibold text-[#EEF2F6]">
                Dispute Evidence Records
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8B98AA]">
                Maintain timestamps and threat scores useful when filing bank disputes
                or 1930 fraud complaints.
              </p>
            </div>
            <div className="rounded-xl border border-[#212B38] bg-[#0B0F14] p-4">
              <RotateCcw className="h-5 w-5 text-cyan-400 mb-2" />
              <p className="text-xs font-semibold text-[#EEF2F6]">
                1-Click Re-inspection
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8B98AA]">
                Re-open any previously scanned SMS, WhatsApp offer, or link directly in
                the lexical diagnostic engine.
              </p>
            </div>
            <div className="rounded-xl border border-[#212B38] bg-[#0B0F14] p-4">
              <Download className="h-5 w-5 text-amber-400 mb-2" />
              <p className="text-xs font-semibold text-[#EEF2F6]">
                Local Privacy Export
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8B98AA]">
                Download your complete activity audit as JSON anytime, or wipe records
                with a single click.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Logged-in view
  const history: UserHistory = getUserHistory(user.id);

  const totalMessageScans = history.messageScans.length;
  const totalUrlScans = history.urlScans.length;
  const totalQuizzes = history.quizAttempts.length;
  const totalItems = totalMessageScans + totalUrlScans + totalQuizzes;

  const highRiskCount =
    history.messageScans.filter((m) => m.riskLevel === 'HIGH').length +
    history.urlScans.filter((u) => u.riskLevel === 'HIGH').length;

  const handleDelete = (type: 'message' | 'url' | 'quiz', id: string) => {
    deleteHistoryItem(user.id, type, id);
    setHistoryKey((prev) => prev + 1);
    onNotify?.('Deleted record from your history.', 'info');
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear your entire scan history? This action cannot be undone.')) {
      clearUserHistory(user.id);
      setHistoryKey((prev) => prev + 1);
      onNotify?.('Cleared all history records.', 'info');
    }
  };

  const handleSyncNow = async () => {
    if (!isSupabaseConfigured()) {
      onNotify?.('Supabase Cloud is not configured. Running in Local Storage Mode.', 'info');
      return;
    }
    setIsSyncing(true);
    try {
      await syncUserHistoryWithCloud(user.id);
      setHistoryKey((prev) => prev + 1);
      onNotify?.('Successfully synchronized history with Supabase cloud database!', 'success');
    } catch {
      onNotify?.('Could not complete cloud sync. Check your internet connection.', 'info');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleExportJSON = () => {
    const payload = {
      exportDate: new Date().toISOString(),
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
      auditRecords: history,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyberaware_audit_${user.name.toLowerCase().replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('Exported audit history JSON file.', 'success');
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  const getRiskBadge = (level: RiskLevel, score: number) => {
    if (level === 'HIGH') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-red-600 dark:text-red-400">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
          HIGH ({score}/100)
        </span>
      );
    }
    if (level === 'MEDIUM') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          MEDIUM ({score}/100)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        LOW ({score}/100)
      </span>
    );
  };

  return (
    <div key={historyKey} className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header Profile & Actions */}
      <div className="flex flex-col gap-4 border-b border-[#212B38] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <User className="h-3.5 w-3.5" />
            <span>Verified Customer Account</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#EEF2F6]">
            {user.name}&apos;s Security History
          </h1>
          <p className="mt-1 text-sm text-[#9AA7B8]">
            {user.email} · Account created {user.joinedAt}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {isSupabaseConfigured() && (
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/20 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Cloud'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleExportJSON}
            disabled={totalItems === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2F3D4F] bg-[#10151C] px-3.5 py-2 text-xs font-medium text-[#EEF2F6] transition-colors hover:border-[#42556E] hover:bg-[#161D26] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5 text-[#9AA7B8]" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            disabled={totalItems === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5 text-red-400" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* Cloud Synchronization Status Banner */}
      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-[#212B38] bg-[#0E141D] p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          {isSupabaseConfigured() ? (
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
              <Cloud className="h-4 w-4" />
            </div>
          ) : (
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-400">
              <HardDrive className="h-4 w-4" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#EEF2F6]">
                {isSupabaseConfigured()
                  ? 'Cloud Database Synchronization Active'
                  : 'Local Storage Standalone Mode'}
              </span>
              {isSupabaseConfigured() && (
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </div>
            <p className="text-[11px] text-[#8B98AA]">
              {isSupabaseConfigured()
                ? 'Your message scans, URL analyses, and quiz performance automatically sync across the Website and Windows desktop application.'
                : 'Scans are currently saved locally on this machine. Add Supabase credentials to sync with the desktop application.'}
            </p>
          </div>
        </div>
        {isSupabaseConfigured() && (
          <span className="shrink-0 text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
            Realtime PostgreSQL
          </span>
        )}
      </div>

      {/* Metrics Row */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#212B38] bg-[#10151C] p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#9AA7B8]">
            <span>Total Inspections</span>
            <History className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#EEF2F6] tabular-nums">
            {totalItems}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8B98AA]">Scans &amp; tests recorded</p>
        </div>

        <div className="rounded-xl border border-[#212B38] bg-[#10151C] p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#9AA7B8]">
            <span>High-Risk Intercepts</span>
            <ShieldAlert className="h-4 w-4 text-red-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-red-400 tabular-nums">
            {highRiskCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8B98AA]">Potentially harmful items</p>
        </div>

        <div className="rounded-xl border border-[#212B38] bg-[#10151C] p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#9AA7B8]">
            <span>URLs Examined</span>
            <Link2 className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#EEF2F6] tabular-nums">
            {totalUrlScans}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8B98AA]">Lexical web link checks</p>
        </div>

        <div className="rounded-xl border border-[#212B38] bg-[#10151C] p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#9AA7B8]">
            <span>Quiz Sessions</span>
            <GraduationCap className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#EEF2F6] tabular-nums">
            {totalQuizzes}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8B98AA]">Safety exercises completed</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#212B38] pb-3">
        {[
          { id: 'all' as FilterTab, label: `All Activity (${totalItems})` },
          { id: 'messages' as FilterTab, label: `Messages (${totalMessageScans})` },
          { id: 'urls' as FilterTab, label: `URLs (${totalUrlScans})` },
          { id: 'quizzes' as FilterTab, label: `Quiz Results (${totalQuizzes})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeTab === t.id
                ? 'bg-emerald-500 text-[#06110D] shadow-xs'
                : 'text-[#9AA7B8] hover:bg-[#141B24] hover:text-[#EEF2F6]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* History Items Feed */}
      <div className="mt-6 space-y-4">
        {totalItems === 0 && (
          <div className="rounded-xl border border-[#212B38] bg-[#10151C] p-10 text-center">
            <History className="mx-auto h-8 w-8 text-[#6C7A8D]" />
            <p className="mt-3 text-sm font-semibold text-[#EEF2F6]">
              No scans recorded yet
            </p>
            <p className="mt-1 text-xs text-[#8B98AA]">
              When you analyse a message or inspect a URL, your scans will be logged here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('analyser')}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#06110D] transition-colors hover:bg-emerald-400"
            >
              <span>Scan a Message Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Message Scans */}
        {(activeTab === 'all' || activeTab === 'messages') &&
          history.messageScans.map((msg) => (
            <div
              key={msg.id}
              className="rounded-xl border border-[#212B38] bg-[#10151C] p-5 shadow-xs transition-all hover:border-[#2F3D4F]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#8B98AA]">
                  <FileSearch className="h-4 w-4 text-emerald-400" />
                  <span className="font-semibold text-[#EEF2F6]">Message Inspection</span>
                  <span>·</span>
                  <span>{formatDate(msg.timestamp)}</span>
                </div>
                {getRiskBadge(msg.riskLevel, msg.indicativeScore)}
              </div>

              {/* Message text container */}
              <div className="mt-3 rounded-lg border border-[#212B38] bg-[#0B0F14] p-3 font-mono text-xs leading-relaxed text-[#CBD5E1]">
                {msg.snippet}
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#9AA7B8]">
                <strong className="text-[#EEF2F6]">Verdict:</strong> {msg.summary}
              </p>

              {/* Action buttons */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1C2430] pt-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onAnalyseMessage(msg.fullText);
                      onNavigate('analyser');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Re-analyse in Engine</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(msg.fullText);
                        onNotify?.('Copied message text to clipboard.', 'success');
                      } catch {
                        onNotify?.('Unable to copy text.', 'info');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-[#8B98AA] transition-colors hover:text-[#EEF2F6]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Text</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete('message', msg.id)}
                  aria-label="Delete message scan"
                  className="rounded p-1 text-[#6C7A8D] transition-colors hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

        {/* URL Scans */}
        {(activeTab === 'all' || activeTab === 'urls') &&
          history.urlScans.map((urlItem) => (
            <div
              key={urlItem.id}
              className="rounded-xl border border-[#212B38] bg-[#10151C] p-5 shadow-xs transition-all hover:border-[#2F3D4F]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#8B98AA]">
                  <Link2 className="h-4 w-4 text-cyan-400" />
                  <span className="font-semibold text-[#EEF2F6]">URL Safety Check</span>
                  <span>·</span>
                  <span>{formatDate(urlItem.timestamp)}</span>
                </div>
                {getRiskBadge(urlItem.riskLevel, urlItem.indicativeScore)}
              </div>

              <div className="mt-3 flex items-center justify-between rounded-lg border border-[#212B38] bg-[#0B0F14] px-3.5 py-2.5 font-mono text-xs text-[#CBD5E1]">
                <span className="truncate pr-4">{urlItem.url}</span>
                <span className="shrink-0 text-[10px] text-[#6C7A8D]">
                  Host: {urlItem.hostname}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#9AA7B8]">
                <strong className="text-[#EEF2F6]">Analysis:</strong> {urlItem.explanation}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-[#1C2430] pt-3">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(urlItem.url);
                      onNotify?.('Copied URL to clipboard.', 'success');
                    } catch {
                      onNotify?.('Unable to copy URL.', 'info');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-[#8B98AA] transition-colors hover:text-[#EEF2F6]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy URL</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete('url', urlItem.id)}
                  aria-label="Delete URL scan"
                  className="rounded p-1 text-[#6C7A8D] transition-colors hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

        {/* Quiz Sessions */}
        {(activeTab === 'all' || activeTab === 'quizzes') &&
          history.quizAttempts.map((q) => (
            <div
              key={q.id}
              className="rounded-xl border border-[#212B38] bg-[#10151C] p-5 shadow-xs transition-all hover:border-[#2F3D4F]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#8B98AA]">
                  <GraduationCap className="h-4 w-4 text-amber-400" />
                  <span className="font-semibold text-[#EEF2F6]">Safety Quiz Exercise</span>
                  <span>·</span>
                  <span>{formatDate(q.timestamp)}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                    q.percentage >= 80
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                      : q.percentage >= 60
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                      : 'border-red-500/40 bg-red-500/10 text-red-400'
                  }`}
                >
                  Score: {q.score} / {q.total} ({q.percentage}%)
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-[#9AA7B8]">
                <span>
                  Filter: <strong className="text-[#EEF2F6]">{q.difficulty || 'All Scenarios'}</strong>
                </span>
                <span>
                  Readiness: {q.percentage >= 80 ? 'High Cyber Readiness' : 'Needs Practice'}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#1C2430] pt-3">
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake Quiz</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete('quiz', q.id)}
                  aria-label="Delete quiz record"
                  className="rounded p-1 text-[#6C7A8D] transition-colors hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
