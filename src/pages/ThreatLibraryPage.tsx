import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { THREAT_CATEGORIES } from '../data/threats';
import type { PageId } from '../types/cyberaware';

interface ThreatLibraryPageProps {
  selectedThreatId: string;
  reviewedThreatIds: string[];
  onSelectThreat: (threatId: string) => void;
  onToggleReviewed: (threatId: string) => void;
  onNavigate: (page: PageId) => void;
  onAnalysePrefill: (messageText: string) => void;
}

export function ThreatLibraryPage({
  selectedThreatId,
  reviewedThreatIds,
  onSelectThreat,
  onToggleReviewed,
  onNavigate,
  onAnalysePrefill,
}: ThreatLibraryPageProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = THREAT_CATEGORIES.filter((cat) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      cat.title.toLowerCase().includes(q) ||
      cat.summary.toLowerCase().includes(q) ||
      cat.whatIsIt.toLowerCase().includes(q) ||
      cat.warningSigns.some((w) => w.toLowerCase().includes(q))
    );
  });

  const activeIndex = Math.max(
    0,
    THREAT_CATEGORIES.findIndex((c) => c.id === selectedThreatId)
  );
  const activeThreat = THREAT_CATEGORIES[activeIndex] ?? THREAT_CATEGORIES[0];
  const isReviewed = reviewedThreatIds.includes(activeThreat.id);
  const prevThreat = activeIndex > 0 ? THREAT_CATEGORIES[activeIndex - 1] : null;
  const nextThreat =
    activeIndex < THREAT_CATEGORIES.length - 1
      ? THREAT_CATEGORIES[activeIndex + 1]
      : null;

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#212B38] pb-6">
        <div>
          <p className="text-xs font-medium text-emerald-400">
            Educational Library
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#EEF2F6] sm:text-4xl">
            Cyber Threat Awareness Library
          </h1>
          <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-[#9AA7B8]">
            Plain-language guides covering the eight cybercrime categories most
            commonly encountered by Indian internet users—with realistic examples,
            warning signs, prevention habits, and response steps.
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs text-[#8B98AA]">Curriculum Progress</p>
          <p className="font-mono text-lg font-semibold text-[#EEF2F6] tabular-nums">
            {reviewedThreatIds.length} / {THREAT_CATEGORIES.length} Reviewed
          </p>
        </div>
      </div>

      {/* Main Split Layout: Category Rail + Detailed Learning Canvas */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Navigation Rail */}
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <label htmlFor="threat-search" className="sr-only">
              Search threat categories
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6C7A8D]"
                aria-hidden="true"
              />
              <input
                id="threat-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search threats or keywords..."
                className="w-full rounded-md border border-[#212B38] bg-[#10151C] py-2.5 pr-3 pl-10 text-sm text-[#EEF2F6] placeholder-[#6C7A8D] focus:border-emerald-500/70 focus:outline-none"
              />
            </div>

            <nav
              aria-label="Cyber threat categories"
              className="mt-4 divide-y divide-[#1B2330] rounded-lg border border-[#212B38] bg-[#10151C]"
            >
              {filteredCategories.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#8B98AA]">
                  No threat modules match "{searchQuery}".
                </div>
              ) : (
                filteredCategories.map((cat) => {
                  const selected = cat.id === activeThreat.id;
                  const done = reviewedThreatIds.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onSelectThreat(cat.id)}
                      aria-current={selected ? 'true' : undefined}
                      className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                        selected
                          ? 'bg-[#17212D] text-[#EEF2F6]'
                          : 'text-[#9AA7B8] hover:bg-[#131A23] hover:text-[#EEF2F6]'
                      }`}
                    >
                      <div className="flex items-baseline gap-3">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            selected ? 'text-emerald-400' : 'text-[#6C7A8D]'
                          }`}
                        >
                          {cat.number}
                        </span>
                        <div>
                          <p className="text-sm font-semibold">{cat.title}</p>
                          <p className="mt-0.5 text-xs text-[#6C7A8D]">
                            {cat.targetGroup}
                          </p>
                        </div>
                      </div>
                      {done && (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                          aria-label="Reviewed"
                        />
                      )}
                    </button>
                  );
                })
              )}
            </nav>
          </div>
        </aside>

        {/* Right Reading Canvas */}
        <article className="lg:col-span-8">
          <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#212B38] pb-6">
              <div>
                <p className="text-xs text-[#8B98AA]">
                  Module {activeThreat.number} of 08 · Commonly affects:{' '}
                  {activeThreat.targetGroup}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#EEF2F6] sm:text-3xl">
                  {activeThreat.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#9AA7B8]">
                  {activeThreat.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleReviewed(activeThreat.id)}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isReviewed
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20'
                    : 'border border-[#2F3D4F] bg-[#161D26] text-[#EEF2F6] hover:border-emerald-500/50'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isReviewed ? 'Reviewed' : 'Mark as Reviewed'}</span>
              </button>
            </div>

            <div className="mt-7 space-y-8">
              {/* 1. What is this cybercrime? */}
              <section>
                <h3 className="font-display text-lg font-semibold text-[#EEF2F6]">
                  1. What is this cybercrime?
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                  {activeThreat.whatIsIt}
                </p>
              </section>

              {/* 2. How does it happen? */}
              <section>
                <h3 className="font-display text-lg font-semibold text-[#EEF2F6]">
                  2. How does it happen?
                </h3>
                <ol className="mt-3 space-y-2.5">
                  {activeThreat.howItHappens.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#CBD5E1]"
                    >
                      <span className="mt-0.5 font-mono text-xs font-semibold text-cyan-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {/* 3. Common warning signs */}
              <section>
                <h3 className="font-display text-lg font-semibold text-[#EEF2F6]">
                  3. Common warning signs
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {activeThreat.warningSigns.map((sign, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#CBD5E1]"
                    >
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                        aria-hidden="true"
                      />
                      <span>{sign}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 4. Realistic Example */}
              <section>
                <h3 className="font-display text-lg font-semibold text-[#EEF2F6]">
                  4. Realistic example of how the scam works
                </h3>
                <div className="mt-3 rounded-md border border-[#283445] bg-[#0B0F14] p-5">
                  <p className="text-xs text-[#8B98AA]">
                    Channel: {activeThreat.realisticExample.channel} · Sender:{' '}
                    {activeThreat.realisticExample.senderLabel}
                  </p>
                  <blockquote className="mt-3 font-mono text-xs leading-relaxed text-[#E6EDF3] sm:text-[13px]">
                    {activeThreat.realisticExample.messageText}
                  </blockquote>
                  <div className="mt-4 border-t border-[#1D2735] pt-3.5">
                    <p className="text-xs font-semibold text-amber-300">
                      Why this is a trap
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#9AA7B8]">
                      {activeThreat.realisticExample.breakdown}
                    </p>
                  </div>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() =>
                        onAnalysePrefill(
                          activeThreat.realisticExample.messageText.replace(
                            /^"|"$/g,
                            ''
                          )
                        )
                      }
                      className="text-xs font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
                    >
                      Inspect this example in Message Analyser →
                    </button>
                  </div>
                </div>
              </section>

              {/* 5. How to identify it */}
              <section>
                <h3 className="font-display text-lg font-semibold text-[#EEF2F6]">
                  5. How to identify it
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#CBD5E1]">
                  {activeThreat.howToIdentify.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 6. How to prevent it */}
              <section>
                <h3 className="font-display text-lg font-semibold text-[#EEF2F6]">
                  6. How to prevent it
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {activeThreat.howToPrevent.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#CBD5E1]"
                    >
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 7. What to do if someone becomes a victim */}
              <section className="rounded-md border border-red-500/30 bg-red-500/[0.05] p-5">
                <h3 className="font-display text-lg font-semibold text-[#EEF2F6]">
                  7. What to do if someone becomes a victim
                </h3>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#D8E1EC]">
                  {activeThreat.ifVictim.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="mt-0.5 font-mono text-xs font-semibold text-red-400 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-red-500/20 pt-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('emergency')}
                    className="inline-flex items-center gap-2 rounded-md border border-red-500/40 bg-red-500/15 px-3.5 py-2 text-xs font-semibold text-red-200 transition-colors hover:bg-red-500/25"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Emergency Help Centre (1930)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('quiz')}
                    className="text-xs font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
                  >
                    Practise in Safety Quiz →
                  </button>
                </div>
              </section>
            </div>

            {/* Module Footer Navigation */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#212B38] pt-6">
              {prevThreat ? (
                <button
                  type="button"
                  onClick={() => onSelectThreat(prevThreat.id)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#9AA7B8] transition-colors hover:text-[#EEF2F6]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {prevThreat.number}. {prevThreat.shortTitle}
                  </span>
                </button>
              ) : (
                <span />
              )}

              {nextThreat ? (
                <button
                  type="button"
                  onClick={() => onSelectThreat(nextThreat.id)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
                >
                  <span>
                    Next: {nextThreat.number}. {nextThreat.shortTitle}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
                >
                  <span>Finished Library · Test Your Knowledge</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
