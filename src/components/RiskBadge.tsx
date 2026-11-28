import { AlertOctagon, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { RiskLevel } from '../types/cyberaware';

interface RiskSummaryBannerProps {
  riskLevel: RiskLevel;
  indicativeScore: number;
  summary: string;
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    label: string;
    border: string;
    bg: string;
    text: string;
    barColor: string;
    icon: typeof ShieldCheck;
  }
> = {
  HIGH: {
    label: 'HIGH RISK',
    border: 'border-red-500/40',
    bg: 'bg-red-500/10 dark:bg-red-500/[0.08]',
    text: 'text-red-600 dark:text-red-400',
    barColor: 'bg-red-500',
    icon: AlertOctagon,
  },
  MEDIUM: {
    label: 'MEDIUM RISK',
    border: 'border-amber-500/40',
    bg: 'bg-amber-500/10 dark:bg-amber-500/[0.08]',
    text: 'text-amber-600 dark:text-amber-400',
    barColor: 'bg-amber-500',
    icon: AlertTriangle,
  },
  LOW: {
    label: 'LOW RISK',
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/[0.08]',
    text: 'text-emerald-600 dark:text-emerald-400',
    barColor: 'bg-emerald-500',
    icon: ShieldCheck,
  },
};

export function RiskSummaryBanner({
  riskLevel,
  indicativeScore,
  summary,
}: RiskSummaryBannerProps) {
  const style = RISK_STYLES[riskLevel];
  const Icon = style.icon;

  return (
    <div className={`rounded-lg border ${style.border} ${style.bg} p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Icon className={`h-6 w-6 shrink-0 ${style.text}`} aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-[#9AA7B8]">Overall Risk Category</p>
            <p className={`font-display text-xl font-bold tracking-tight ${style.text}`}>
              {style.label}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs text-[#9AA7B8]">Indicative Risk Score</p>
          <p className="font-mono text-2xl font-semibold text-[#EEF2F6] tabular-nums">
            {indicativeScore}
            <span className="text-sm font-normal text-[#8B98AA]"> / 100</span>
          </p>
          <p className="text-[11px] text-[#8B98AA]">
            Rule-based indicator index, not a probability
          </p>
        </div>
      </div>

      {/* Linear meter */}
      <div
        className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#1C2430]"
        role="progressbar"
        aria-valuenow={indicativeScore}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Indicative risk score meter"
      >
        <div
          className={`h-full transition-all duration-300 ${style.barColor}`}
          style={{ width: `${Math.max(4, indicativeScore)}%` }}
        />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[#D8E1EC]">{summary}</p>
    </div>
  );
}
