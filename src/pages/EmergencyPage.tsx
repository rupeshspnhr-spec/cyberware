import { useState } from 'react';
import {
  AlertOctagon,
  CheckSquare,
  Copy,
  ExternalLink,
  PhoneCall,
  ShieldAlert,
  Square,
} from 'lucide-react';

interface EmergencyPageProps {
  onNotify: (message: string, tone?: 'success' | 'info') => void;
}

interface EmergencyStep {
  id: string;
  number: string;
  title: string;
  description: string;
  priority: string;
}

const RESPONSE_STEPS: EmergencyStep[] = [
  {
    id: 'step-bank',
    number: '01',
    title: 'Contact your bank or payment service provider immediately',
    priority: 'Immediate',
    description:
      'Use the official helpline printed on the back of your debit/credit card or inside your verified banking/UPI app to freeze compromised cards, UPI access, or netbanking immediately.',
  },
  {
    id: 'step-1930',
    number: '02',
    title: 'Call India’s Cyber Financial Fraud Helpline: 1930',
    priority: 'Within the First Hour',
    description:
      'If money has been debited fraudulently via UPI, card, or netbanking, dial 1930 immediately. Early reporting during the "Golden Hour" helps authorities flag and attempt to put disputed funds on hold across banking channels.',
  },
  {
    id: 'step-portal',
    number: '03',
    title: 'File an official complaint on the National Cyber Crime Reporting Portal',
    priority: 'Official Report',
    description:
      'Submit a formal complaint with transaction details and screenshots at https://cybercrime.gov.in/. Keep your acknowledgement number safely for bank and police follow-up.',
  },
  {
    id: 'step-secure',
    number: '04',
    title: 'Secure compromised accounts and disconnect suspicious apps',
    priority: 'Containment',
    description:
      'If you installed an unknown APK or screen-sharing app, disconnect the device from Wi-Fi/mobile data, uninstall the suspicious app, and sign out of active sessions from another clean device.',
  },
  {
    id: 'step-passwords',
    number: '05',
    title: 'Change affected passwords and enable Two-Factor Authentication',
    priority: 'Recovery',
    description:
      'Update passwords for your primary email, banking portals, and social media accounts using unique passphrases. Enable 2FA / 2-Step Verification everywhere available.',
  },
  {
    id: 'step-evidence',
    number: '06',
    title: 'Preserve all relevant evidence before deleting chats',
    priority: 'Documentation',
    description:
      'Do not delete SMS messages, WhatsApp/Telegram chats, call logs, bank debit alerts, UTR/transaction reference numbers, scammer UPI IDs, or phishing URLs—take clear screenshots first.',
  },
  {
    id: 'step-no-share',
    number: '07',
    title: 'Avoid sharing OTPs, UPI PINs, or banking credentials with anyone',
    priority: 'Secondary Scam Defence',
    description:
      'Beware of "fund recovery agents" on social media or callers claiming they need your OTP or a fee to return stolen money. Official banks and police never ask for OTPs, PINs, or recovery fees.',
  },
];

const EVIDENCE_ITEMS = [
  'Bank / UPI Transaction ID (UTR / RRN number), exact amount, date, and time of each debit.',
  'Name of your bank / payment app and the beneficiary UPI ID or account number where funds went.',
  'Screenshots of the fraudulent SMS, WhatsApp/Telegram chat, email headers, or social media profile.',
  'Scammer’s phone number(s), call log timestamps, and any suspicious URLs or APK filenames.',
  'A brief timeline of what happened so you can report accurately to 1930 and cybercrime.gov.in.',
];

export function EmergencyPage({ onNotify }: EmergencyPageProps) {
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const toggleStep = (stepId: string) => {
    setCompletedSteps((prev) =>
      prev.includes(stepId)
        ? prev.filter((id) => id !== stepId)
        : [...prev, stepId]
    );
  };

  const handleCopy1930 = async () => {
    try {
      await navigator.clipboard.writeText('1930');
      onNotify('Copied helpline number 1930 to clipboard.', 'success');
    } catch {
      onNotify('Dial 1930 from your phone for India’s cyber financial fraud helpline.', 'info');
    }
  };

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Urgent Header */}
      <div className="border-b border-[#212B38] pb-6">
        <p className="text-xs font-medium text-red-400">
          Incident Response Guidance · Official Indian Channels
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#EEF2F6] sm:text-4xl">
          Think You&apos;ve Been Scammed? Act Immediately.
        </h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-[#9AA7B8]">
          Stay calm and move quickly. In financial cyber fraud, contacting your
          bank and reporting through India&apos;s official channels within the first
          hour significantly improves the chance of limiting loss.
        </p>
      </div>

      {/* Primary Official Emergency Action Strip */}
      <section
        aria-label="Official emergency reporting channels"
        className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2"
      >
        {/* 1930 Helpline */}
        <div className="flex flex-col justify-between rounded-lg border border-red-500/40 bg-red-500/[0.06] p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-red-300">
                National Cyber Financial Fraud Helpline (India)
              </p>
              <AlertOctagon className="h-5 w-5 text-red-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-4xl font-bold tracking-tight text-[#EEF2F6] tabular-nums">
              1930
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
              Call immediately if unauthorised money has been debited via UPI,
              debit/credit card, wallet, or netbanking.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="tel:1930"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-400"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span>Call 1930 Now</span>
            </a>
            <button
              type="button"
              onClick={handleCopy1930}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-red-500/40 bg-[#141A22] px-4 py-2.5 text-sm font-medium text-[#EEF2F6] transition-colors hover:border-red-400"
            >
              <Copy className="h-4 w-4 text-red-300" aria-hidden="true" />
              <span>Copy 1930</span>
            </button>
          </div>
        </div>

        {/* National Cyber Crime Reporting Portal */}
        <div className="flex flex-col justify-between rounded-lg border border-cyan-500/35 bg-[#10151C] p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-cyan-400">
                Official Government Reporting Portal
              </p>
              <ExternalLink className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#EEF2F6]">
              National Cyber Crime Reporting Portal
            </h2>
            <p className="mt-1 font-mono text-xs text-cyan-300">
              https://cybercrime.gov.in/
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#9AA7B8]">
              File an official online complaint for financial fraud, phishing,
              social-media impersonation, online job scams, or other cybercrimes.
            </p>
          </div>

          <div className="mt-6">
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06110D] transition-colors hover:bg-emerald-400"
            >
              <span>Open cybercrime.gov.in</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Interactive 7-Step Action Checklist + Evidence Guide */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[#EEF2F6] sm:text-2xl">
              Step-by-Step Emergency Response Checklist
            </h2>
            <span className="font-mono text-xs text-[#9AA7B8] tabular-nums">
              {completedSteps.length} / {RESPONSE_STEPS.length} checked
            </span>
          </div>
          <p className="mt-1 text-xs text-[#8B98AA]">
            Use this checklist to track your immediate steps (checkboxes stay
            local to this screen and are never stored).
          </p>

          <div className="mt-5 divide-y divide-[#212B38] rounded-lg border border-[#212B38] bg-[#10151C]">
            {RESPONSE_STEPS.map((step) => {
              const checked = completedSteps.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  aria-pressed={checked}
                  className="flex w-full items-start gap-4 p-5 text-left transition-colors hover:bg-[#141B24]"
                >
                  <span className="mt-0.5 shrink-0 text-emerald-400">
                    {checked ? (
                      <CheckSquare className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Square
                        className="h-5 w-5 text-[#6C7A8D]"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3
                        className={`font-display text-base font-semibold ${
                          checked
                            ? 'text-[#8B98AA] line-through'
                            : 'text-[#EEF2F6]'
                        }`}
                      >
                        <span className="mr-2 font-mono text-xs text-cyan-400 tabular-nums">
                          {step.number}.
                        </span>
                        {step.title}
                      </h3>
                      <span className="text-xs text-[#6C7A8D]">
                        {step.priority}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#9AA7B8]">
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Evidence Preservation + Disclaimer Rail */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-6">
            <h2 className="font-display text-base font-bold text-[#EEF2F6]">
              Evidence to Keep Ready
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8B98AA]">
              Having these details in front of you makes calling 1930 or filing
              on cybercrime.gov.in faster and more accurate:
            </p>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#CBD5E1]">
              {EVIDENCE_ITEMS.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-mono font-semibold text-emerald-400 tabular-nums">
                    {idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-amber-500/35 bg-amber-500/[0.06] p-6">
            <div className="flex items-center gap-2 text-amber-300">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#EEF2F6]">
                Important Scope Disclaimer
              </h3>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#CBD5E1]">
              CyberAware provides general cybersecurity awareness and initial
              first-step guidance only. It does{' '}
              <strong className="font-semibold text-[#EEF2F6]">not</strong>{' '}
              investigate cybercrime cases, recover stolen funds, or replace
              official banking or law-enforcement services.
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-[#9AA7B8]">
              Always verify current official instructions directly on{' '}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 underline hover:text-cyan-300"
              >
                cybercrime.gov.in
              </a>{' '}
              or with your bank and local police station.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
