import { ExternalLink, ShieldCheck } from 'lucide-react';
import type { PageId } from '../types/cyberaware';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-[#212B38] bg-[#0C1016]">
      <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & Academic Context */}
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2.5 text-left text-[#EEF2F6]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-emerald-500/35 bg-emerald-500/10 text-emerald-400">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-base font-bold tracking-tight">
                CyberAware
              </span>
            </button>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#9AA7B8]">
              A community-focused cybercrime awareness and prevention platform helping
              everyday internet users recognise suspicious messages, examine risky URLs,
              and respond safely to digital fraud.
            </p>
            <p className="mt-4 text-xs text-[#6C7A8D]">
              Academic Community Project · Department of Computer Science &amp;
              Engineering, Dayananda Sagar College of Engineering (DSCE), Bangalore.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#EEF2F6]">Platform</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#9AA7B8]">
              {[
                { id: 'home' as PageId, label: 'Home' },
                { id: 'threats' as PageId, label: 'Cyber Threat Library' },
                { id: 'analyser' as PageId, label: 'Message Risk Analyser' },
                { id: 'url-checker' as PageId, label: 'URL Safety Checker' },
                { id: 'quiz' as PageId, label: 'Cyber Safety Quiz' },
                { id: 'history' as PageId, label: 'Security Scan History' },
                { id: 'about' as PageId, label: 'About CyberAware' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="transition-colors hover:text-emerald-400"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Indian Cybercrime Resources */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#EEF2F6]">
              Official Indian Reporting Resources
            </h3>
            <ul className="mt-3 space-y-3 text-sm text-[#9AA7B8]">
              <li>
                <a
                  href="https://cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-cyan-400 transition-colors hover:text-cyan-300"
                >
                  <span>National Cyber Crime Reporting Portal</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <p className="mt-0.5 text-xs text-[#6C7A8D]">
                  https://cybercrime.gov.in/
                </p>
              </li>
              <li>
                <a
                  href="tel:1930"
                  className="inline-flex items-center gap-2 font-medium text-[#EEF2F6] transition-colors hover:text-emerald-400"
                >
                  <span>Cyber Financial Fraud Helpline:</span>
                  <span className="font-mono font-semibold text-red-400 tabular-nums">
                    1930
                  </span>
                </a>
                <p className="mt-0.5 text-xs text-[#6C7A8D]">
                  Call immediately in case of financial cyber fraud.
                </p>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('emergency')}
                  className="text-sm font-medium text-emerald-400 transition-colors hover:text-emerald-300"
                >
                  Open Emergency Help Centre →
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Disclaimer */}
        <div className="mt-10 border-t border-[#212B38] pt-6">
          <p className="text-xs leading-relaxed text-[#8B98AA]">
            CyberAware provides educational risk indicators, not guaranteed security
            verdicts. Automated analysis may produce incorrect results. Always verify
            suspicious communications through official channels. CyberAware does not
            provide law-enforcement investigation services and never asks for OTPs,
            passwords, full card numbers, or UPI PINs.
          </p>
        </div>
      </div>
    </footer>
  );
}
