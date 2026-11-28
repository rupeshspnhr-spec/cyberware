import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileSearch,
  GraduationCap,
  Lightbulb,
  Link2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { DisclaimerNotice } from '../components/DisclaimerNotice';
import { DownloadWindowsButton } from '../components/DownloadWindowsButton';
import { SAMPLE_MESSAGES } from '../data/examples';
import { THREAT_CATEGORIES } from '../data/threats';
import { getDailyTip, SAFETY_TIPS } from '../data/tips';
import type { LearningProgress, PageId, SafetyTip } from '../types/cyberaware';

interface HomePageProps {
  progress: LearningProgress;
  onNavigate: (page: PageId) => void;
  onOpenThreat: (threatId: string) => void;
  onAnalysePrefill: (messageText: string) => void;
}

const TIP_CATEGORIES: Array<'All' | SafetyTip['category']> = [
  'All',
  'Payments & UPI',
  'Accounts & Passwords',
  'Messages & Links',
  'Jobs & Offers',
];

const HERO_SPECIMEN = SAMPLE_MESSAGES[0];

export function HomePage({
  progress,
  onNavigate,
  onOpenThreat,
  onAnalysePrefill,
}: HomePageProps) {
  const [quickInput, setQuickInput] = useState('');
  const [quickError, setQuickError] = useState<string | null>(null);
  const [selectedTipCategory, setSelectedTipCategory] = useState<
    'All' | SafetyTip['category']
  >('All');

  const dailyTip = getDailyTip();
  const filteredTips =
    selectedTipCategory === 'All'
      ? SAFETY_TIPS.filter((t) => t.id !== dailyTip.id).slice(0, 6)
      : SAFETY_TIPS.filter((t) => t.category === selectedTipCategory);

  const featuredThreats = THREAT_CATEGORIES.slice(0, 4);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickInput.trim();
    if (!trimmed) {
      setQuickError('Paste a suspicious SMS, WhatsApp text, or email excerpt first.');
      return;
    }
    setQuickError(null);
    onAnalysePrefill(trimmed);
  };

  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
      {/* 1. HERO SECTION — Asymmetric 2-column split */}
      <section className="pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>DSCE Cybercrime Awareness &amp; Prevention Initiative · Bangalore</span>
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.35rem,4.2vw,3.65rem)] font-extrabold leading-[1.08] tracking-tight text-[#EEF2F6]">
              Think Before You Click.
              <br />
              <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                Stay Ahead of Digital Fraud.
              </span>
            </h1>
            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#9AA7B8] sm:text-lg">
              Understand digital threats, inspect suspicious messages and URLs, and
              build resilient safety habits with CyberAware—designed for everyday internet
              users and families across India.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('analyser')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06110D] shadow-sm transition-all duration-150 hover:bg-emerald-400 hover:shadow active:scale-95"
              >
                <FileSearch className="h-4 w-4" aria-hidden="true" />
                <span>Analyse a Message</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('threats')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#2F3D4F] bg-[#10151C] px-5 py-2.5 text-sm font-semibold text-[#EEF2F6] shadow-xs transition-all duration-150 hover:border-[#42556E] hover:bg-[#161D26] active:scale-95"
              >
                <span>Explore Cyber Threats</span>
                <ArrowRight className="h-4 w-4 text-[#9AA7B8]" aria-hidden="true" />
              </button>
              <DownloadWindowsButton variant="hero" />
            </div>

            <div className="mt-8 flex flex-col gap-y-1.5 border-t border-[#1C2430] pt-5 text-xs text-[#8B98AA] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Local explainable rule engine
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Zero permissions required
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Submitted text is never stored
              </span>
            </div>
          </div>

          {/* Right Hero Visual: Interactive Diagnostic Inspector Console */}
          <div className="flex flex-col justify-between rounded-xl border border-[#212B38] bg-[#10151C] p-5 sm:p-6 shadow-md lg:col-span-5">
            <div>
              {/* Forensics Console Header */}
              <div className="flex items-center justify-between border-b border-[#212B38] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="font-mono text-xs font-medium text-[#8B98AA]">
                    specimen-inspector://sms-01
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-red-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                  HIGH RISK
                </span>
              </div>

              {/* Annotated Message Specimen */}
              <div className="mt-4 rounded-lg border border-[#212B38] bg-[#0B0F14] p-4 font-mono text-xs leading-relaxed text-[#CBD5E1] shadow-inner">
                <div className="flex items-center justify-between border-b border-[#1C2430] pb-2 mb-2.5 text-[11px] text-[#6C7A8D]">
                  <span>SAMPLE SMS · UNVERIFIED HEADER</span>
                  <span className="font-mono">RISK SCORE: 88/100</span>
                </div>
                <p>
                  <mark className="rounded bg-amber-500/25 px-1 py-0.5 text-amber-200">
                    URGENT:
                  </mark>{' '}
                  Dear Customer, your bank account will be{' '}
                  <mark className="rounded bg-red-500/25 px-1 py-0.5 text-red-200">
                    suspended within 2 hours
                  </mark>{' '}
                  because your PAN KYC has expired. Update immediately at{' '}
                  <mark className="rounded bg-cyan-500/25 px-1 py-0.5 text-cyan-200">
                    http://bit.ly/bank-kyc-update-in
                  </mark>{' '}
                  and{' '}
                  <mark className="rounded bg-red-500/25 px-1 py-0.5 text-red-200">
                    verify with your OTP
                  </mark>
                  .
                </p>
              </div>

              {/* Structured Indicators List */}
              <div className="mt-4 divide-y divide-[#1C2430] text-xs">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    <span className="font-medium text-[#EEF2F6]">
                      Account suspension &amp; KYC coercion
                    </span>
                  </div>
                  <span className="shrink-0 font-mono font-semibold text-red-400">High Risk</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    <span className="font-medium text-[#EEF2F6]">
                      Credential &amp; OTP harvesting request
                    </span>
                  </div>
                  <span className="shrink-0 font-mono font-semibold text-red-400">High Risk</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    <span className="font-medium text-[#EEF2F6]">
                      Shortened unverified link redirect
                    </span>
                  </div>
                  <span className="shrink-0 font-mono font-semibold text-amber-400">Medium Risk</span>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-[#212B38] pt-4">
              <button
                type="button"
                onClick={() => onAnalysePrefill(HERO_SPECIMEN.text)}
                className="group flex w-full items-center justify-between rounded-lg border border-[#2F3D4F] bg-[#161D26] px-4 py-2.5 text-xs font-semibold text-[#EEF2F6] transition-all hover:border-emerald-500/50 hover:bg-[#141B24] hover:text-emerald-400 active:scale-[0.99]"
              >
                <span>Test this demonstration specimen in Analyser</span>
                <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECURITY AWARENESS DASHBOARD STRIP (Full-width 4-column hairline grid) */}
      <section aria-labelledby="dashboard-heading" className="pb-14">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="dashboard-heading"
            className="text-sm font-semibold text-[#EEF2F6]"
          >
            Your Security Awareness Dashboard
          </h2>
          <p className="text-xs text-[#6C7A8D]">
            Local session progress · Built-in curriculum counts (no synthetic external stats)
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#212B38] rounded-lg border border-[#212B38] bg-[#10151C] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <button
            type="button"
            onClick={() => onNavigate('threats')}
            className="group flex flex-col justify-between p-5 text-left transition-colors hover:bg-[#141B24] sm:border-b sm:border-r sm:border-[#212B38] lg:border-b-0 lg:border-r-0"
          >
            <div className="flex items-center justify-between text-xs text-[#9AA7B8]">
              <span>Cyber Threats Explained</span>
              <BookOpen className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            </div>
            <div className="mt-3">
              <p className="font-mono text-2xl font-semibold text-[#EEF2F6] tabular-nums">
                {progress.reviewedThreatIds.length} / {THREAT_CATEGORIES.length}
              </p>
              <p className="mt-1 text-xs text-[#8B98AA] group-hover:text-emerald-400">
                Modules reviewed · Open library →
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="group flex flex-col justify-between p-5 text-left transition-colors hover:bg-[#141B24] sm:border-b sm:border-[#212B38] lg:border-b-0"
          >
            <div className="flex items-center justify-between text-xs text-[#9AA7B8]">
              <span>Quiz Progress</span>
              <GraduationCap className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            </div>
            <div className="mt-3">
              <p className="font-mono text-2xl font-semibold text-[#EEF2F6] tabular-nums">
                {progress.bestQuizPercentage !== null
                  ? `${progress.bestQuizPercentage}%`
                  : '0%'}
              </p>
              <p className="mt-1 text-xs text-[#8B98AA] group-hover:text-cyan-400">
                {progress.quizAttempts > 0
                  ? `Best score across ${progress.quizAttempts} attempt${progress.quizAttempts === 1 ? '' : 's'} · Retake →`
                  : '24 scenarios ready · Take quiz →'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('url-checker')}
            className="group flex flex-col justify-between p-5 text-left transition-colors hover:bg-[#141B24] sm:border-r sm:border-[#212B38] lg:border-r-0"
          >
            <div className="flex items-center justify-between text-xs text-[#9AA7B8]">
              <span>Interactive Tools</span>
              <Link2 className="h-4 w-4 text-amber-400" aria-hidden="true" />
            </div>
            <div className="mt-3">
              <p className="font-mono text-2xl font-semibold text-[#EEF2F6] tabular-nums">
                2 Tools
              </p>
              <p className="mt-1 text-xs text-[#8B98AA] group-hover:text-amber-300">
                Message Analyser &amp; Safe URL Checker →
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              document
                .getElementById('daily-tips-section')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
            className="group flex flex-col justify-between p-5 text-left transition-colors hover:bg-[#141B24]"
          >
            <div className="flex items-center justify-between text-xs text-[#9AA7B8]">
              <span>Practical Safety Tips</span>
              <Lightbulb className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            </div>
            <div className="mt-3">
              <p className="font-mono text-2xl font-semibold text-[#EEF2F6] tabular-nums">
                {SAFETY_TIPS.length} Guides
              </p>
              <p className="mt-1 text-xs text-[#8B98AA] group-hover:text-emerald-400">
                Daily habit checklist · Read below →
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* 3. QUICK ACCESS TO MESSAGE ANALYSER BAND */}
      <section className="border-y border-[#212B38] py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-cyan-400">Quick Inspection</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#EEF2F6] sm:text-3xl">
              Received a suspicious SMS or WhatsApp text?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9AA7B8]">
              Paste it below to open a structured warning-sign breakdown in the Message
              Analyser. Never paste your own OTPs, passwords, or UPI PINs.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onAnalysePrefill(SAMPLE_MESSAGES[1].text)}
                className="rounded-md border border-[#212B38] bg-[#10151C] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#2F3D4F] hover:text-[#EEF2F6]"
              >
                Sample: UPI Refund Trap
              </button>
              <button
                type="button"
                onClick={() => onAnalysePrefill(SAMPLE_MESSAGES[2].text)}
                className="rounded-md border border-[#212B38] bg-[#10151C] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#2F3D4F] hover:text-[#EEF2F6]"
              >
                Sample: Fake Job Task Offer
              </button>
            </div>
          </div>

          <form onSubmit={handleQuickSubmit} className="lg:col-span-7">
            <label htmlFor="quick-message-input" className="sr-only">
              Paste a suspicious message to analyse
            </label>
            <textarea
              id="quick-message-input"
              rows={3}
              value={quickInput}
              onChange={(e) => {
                setQuickInput(e.target.value);
                if (quickError) setQuickError(null);
              }}
              placeholder="Paste suspicious SMS, WhatsApp message, or email text here..."
              className="w-full resize-none rounded-lg border border-[#212B38] bg-[#10151C] p-4 text-sm text-[#EEF2F6] placeholder-[#6C7A8D] transition-colors focus:border-emerald-500/70 focus:outline-none"
            />
            {quickError && (
              <p role="alert" className="mt-2 text-xs text-red-400">
                {quickError}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#6C7A8D]">
                Runs locally with transparent rule checks · Not stored
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('url-checker')}
                  className="rounded-md border border-[#212B38] bg-[#10151C] px-3.5 py-2 text-xs font-semibold text-[#CBD5E1] transition-colors hover:border-[#2F3D4F] hover:text-[#EEF2F6]"
                >
                  Check a URL Instead
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#06110D] transition-colors hover:bg-emerald-400"
                >
                  <span>Analyse Message</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 4. FEATURED CYBERSECURITY THREATS (Structured Editorial Index, not repetitive cards) */}
      <section className="py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-400">
              Awareness Curriculum
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#EEF2F6] sm:text-3xl">
              Common cyber threats targeting Indian users
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('threats')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
          >
            <span>View all 8 threat guides</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 divide-y divide-[#212B38] border-y border-[#212B38]">
          {featuredThreats.map((threat) => {
            const isReviewed = progress.reviewedThreatIds.includes(threat.id);
            return (
              <button
                key={threat.id}
                type="button"
                onClick={() => onOpenThreat(threat.id)}
                className="group grid w-full grid-cols-1 gap-4 py-6 text-left transition-colors hover:bg-[#0E131A] sm:px-3 md:grid-cols-12 md:items-center"
              >
                <div className="flex items-baseline gap-4 md:col-span-4">
                  <span className="font-mono text-sm font-semibold text-[#6C7A8D] tabular-nums">
                    {threat.number}.
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#EEF2F6] transition-colors group-hover:text-emerald-400">
                      {threat.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6C7A8D]">
                      {threat.targetGroup}
                      {isReviewed && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span className="text-emerald-400">Reviewed</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-[#9AA7B8] md:col-span-6">
                  {threat.summary}
                </p>
                <div className="flex items-center justify-start md:col-span-2 md:justify-end">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#CBD5E1] transition-colors group-hover:text-emerald-400">
                    <span>Read guide</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. DAILY CYBER SAFETY TIP + BROWSABLE LIBRARY */}
      <section
        id="daily-tips-section"
        className="border-t border-[#212B38] py-14"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Featured Tip of the Day */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-amber-400">
              Daily Cyber Safety Tip
            </p>
            <div className="mt-3 rounded-lg border border-[#212B38] bg-[#10151C] p-6">
              <p className="text-xs text-[#8B98AA]">
                Featured Today · {dailyTip.category}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold leading-snug text-[#EEF2F6]">
                {dailyTip.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9AA7B8]">
                {dailyTip.summary}
              </p>
              <div className="mt-5 border-t border-[#212B38] pt-4">
                <p className="text-xs font-semibold text-emerald-400">
                  Practical Habit
                </p>
                <p className="mt-1 text-sm text-[#D8E1EC]">
                  {dailyTip.actionableStep}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-red-500/25 bg-red-500/[0.04] p-5">
              <div className="flex items-start gap-3">
                <ShieldAlert
                  className="mt-0.5 h-5 w-5 shrink-0 text-red-400"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold text-[#EEF2F6]">
                    Suspect you have already been scammed?
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#9AA7B8]">
                    Act within the first hour. Contact your bank, dial India’s
                    helpline 1930, and file a report at cybercrime.gov.in.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('emergency')}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-300 transition-colors hover:text-red-200"
                  >
                    <span>Go to Emergency Help Centre</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Filterable Safety Tips Directory */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-bold text-[#EEF2F6]">
                Everyday Safety Habits
              </h3>
              <div
                role="tablist"
                aria-label="Filter safety tips by category"
                className="flex flex-wrap items-center gap-1 rounded-md border border-[#212B38] bg-[#10151C] p-1"
              >
                {TIP_CATEGORIES.map((cat) => {
                  const active = selectedTipCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedTipCategory(cat)}
                      className={`whitespace-nowrap rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#1D2633] text-[#EEF2F6]'
                          : 'text-[#8B98AA] hover:text-[#EEF2F6]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 divide-y divide-[#212B38] border-y border-[#212B38]">
              {filteredTips.map((tip) => (
                <div key={tip.id} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#EEF2F6]">
                      {tip.title}
                    </h4>
                    <span className="text-xs text-[#6C7A8D]">{tip.category}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9AA7B8]">
                    {tip.summary}
                  </p>
                  <p className="mt-1.5 text-xs text-emerald-400/90">
                    Action: {tip.actionableStep}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY CYBERAWARE MATTERS */}
      <section className="border-t border-[#212B38] py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-emerald-400">
              Why CyberAware Matters
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#EEF2F6] sm:text-3xl">
              Practical defence starts before a click happens.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#9AA7B8]">
              As UPI, online banking, messaging apps, and e-commerce become part of
              daily life across India, fraudsters increasingly rely on psychological
              urgency rather than complex technical exploits. CyberAware brings plain-language
              education, explainable risk checks, practice quizzes, and official reporting
              guidance together in one accessible website.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 transition-colors hover:text-cyan-300"
            >
              <span>Read about the DSCE academic project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                title: 'College Students & Job Seekers',
                body: 'Recognise fake part-time task scams, Telegram recruitment traps, and hijacked social-media links before paying fees or sharing IDs.',
              },
              {
                title: 'Working Professionals',
                body: 'Spot lookalike corporate emails, investment WhatsApp groups, and fake courier or tax notices amid busy workdays.',
              },
              {
                title: 'Senior Citizens & Families',
                body: 'Clear, jargon-free guidance on OTP calls, fake bank KYC threats, and "digital arrest" extortion scripts—with 1930 help always one click away.',
              },
              {
                title: 'Small-Business Owners',
                body: 'Avoid UPI collect-request traps, fake payment screenshots, and fraudulent refund calls while accepting digital payments safely.',
              },
            ].map((group) => (
              <div
                key={group.title}
                className="rounded-lg border border-[#212B38] bg-[#10151C] p-5"
              >
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-[#EEF2F6]">
                    {group.title}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#9AA7B8]">
                  {group.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex items-center justify-between gap-4 rounded-lg border border-[#212B38] bg-[#10151C] p-5 flex-wrap">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
            <p className="text-sm text-[#D8E1EC]">
              Ready to test your instincts against real Indian scam scenarios?
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-[#06110D] transition-colors hover:bg-emerald-400"
          >
            <span>Start Cyber Safety Quiz</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8">
          <DisclaimerNotice compact />
        </div>
      </section>
    </div>
  );
}
