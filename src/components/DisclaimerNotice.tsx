import { Info } from 'lucide-react';

interface DisclaimerNoticeProps {
  compact?: boolean;
}

export function DisclaimerNotice({ compact = false }: DisclaimerNoticeProps) {
  return (
    <div
      className={`flex items-start gap-3 rounded-lg border border-[#212B38] bg-[#10151C] ${
        compact ? 'px-4 py-3' : 'p-4 sm:p-5'
      }`}
    >
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-[#8B98AA]"
        aria-hidden="true"
      />
      <p className="text-xs leading-relaxed text-[#9AA7B8]">
        CyberAware provides educational risk indicators, not guaranteed security
        verdicts. Automated analysis may produce incorrect results. Always verify
        suspicious communications through official channels.
      </p>
    </div>
  );
}
