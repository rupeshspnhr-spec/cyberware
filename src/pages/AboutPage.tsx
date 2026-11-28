import { ArrowRight, CheckCircle2, Cpu, Lock, ShieldCheck, Users } from 'lucide-react';
import { DisclaimerNotice } from '../components/DisclaimerNotice';
import type { PageId } from '../types/cyberaware';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

const OBJECTIVES = [
  'Provide a plain-language Cyber Threat Awareness Library covering common Indian digital fraud categories, warning signs, prevention practices, and safe victim responses.',
  'Offer a transparent, explainable Message Risk Analyser starting with a verifiable rule-based baseline and structured for future Python FastAPI + scikit-learn hybrid text classification.',
  'Provide a deep URL Safety Checker that performs live sandboxed probing, page content & credential harvester scanning, domain age intelligence, and real-time threat feed verification.',
  'Help users practise identifying social-engineering tactics through an interactive scenario-based Cyber Safety Quiz with immediate explanations.',
  'Direct users who suspect or experience cyber fraud immediately toward official Indian reporting channels—helpline 1930 and https://cybercrime.gov.in/.',
];

const BENEFICIARIES = [
  {
    group: 'College Students & Young Adults',
    detail:
      'Frequent users of UPI, social media, and online recruitment platforms who encounter fake job tasks, shopping scams, and phishing links.',
  },
  {
    group: 'Working Professionals',
    detail:
      'Regular users of online banking, corporate email, courier services, and retail investment platforms targeted by impersonation and fake KYC notices.',
  },
  {
    group: 'Senior Citizens',
    detail:
      'Citizens who benefit from clear, jargon-free guidance on OTP protection, phone-call scams, and calm step-by-step emergency actions.',
  },
  {
    group: 'Small-Business Owners',
    detail:
      'Merchants accepting daily UPI payments who need practical protection against collect-request traps and fabricated payment screenshots.',
  },
  {
    group: 'General Internet Users',
    detail:
      'Everyday smartphone and computer users seeking one trustworthy, privacy-respecting place to check suspicious messages and build safer habits.',
  },
];

const PRIVACY_PRINCIPLES = [
  'Analyses only text or URLs that users intentionally paste and submit.',
  'Never requests access to SMS inboxes, WhatsApp chats, emails, contacts, or banking applications.',
  'Never asks users to enter OTPs, passwords, UPI PINs, or complete debit/credit card details.',
  'Does not store pasted messages or submitted URLs by default.',
  'Executes live URL inspections within an isolated secure cloud sandbox to protect user devices from malicious scripts.',
  'Explicitly labels automated results as educational risk indicators—never guaranteed security verdicts.',
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="border-b border-[#212B38] pb-8">
        <p className="text-xs font-medium text-emerald-400">
          Community / Societal Academic Project · DSCE, Bangalore
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#EEF2F6] sm:text-4xl">
          About CyberAware
        </h1>
        <p className="mt-3 max-w-[70ch] text-base leading-relaxed text-[#CBD5E1]">
          Proposed Title:{' '}
          <span className="font-semibold text-[#EEF2F6]">
            Development of a Hybrid AI/ML-Based Cybercrime Awareness and Prevention System
          </span>
        </p>
        <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#9AA7B8]">
          CyberAware is a community and societal engineering project developed by
          a team of three BE Computer Science &amp; Engineering students at
          Dayananda Sagar College of Engineering (DSCE), Bangalore.
        </p>
      </div>

      {/* Problem & Motivation */}
      <section className="grid grid-cols-1 gap-8 border-b border-[#212B38] py-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="font-display text-xl font-bold text-[#EEF2F6]">
            The Problem of Increasing Cybercrime
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9AA7B8]">
            Digital payment platforms such as UPI, online banking, messaging apps,
            and e-commerce have transformed everyday convenience across India. At
            the same time, online fraudsters increasingly target ordinary citizens
            through phishing links, fake bank KYC warnings, UPI collect-request
            traps, OTP theft, fake recruitment offers, and social-media
            impersonation.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#9AA7B8]">
            Practical cyber-safety guidance is often scattered across technical
            articles or only discovered after a financial loss occurs. When a
            person receives an alarming SMS or WhatsApp link, they often do not
            know which warning signs to look for or what safe first steps to take.
          </p>
        </div>

        <div className="lg:col-span-6">
          <h2 className="font-display text-xl font-bold text-[#EEF2F6]">
            Motivation &amp; Preventive Approach
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9AA7B8]">
            CyberAware was created to bridge that gap through an accessible,
            educational, and preventive platform. Rather than acting as an opaque
            black box, CyberAware explains{' '}
            <em className="not-italic text-[#EEF2F6]">why</em> a message or link
            looks suspicious—helping people build lasting judgement they can apply
            every day.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#9AA7B8]">
            The project focuses on two planned access channels: this responsive web
            application (usable across desktop, laptop, tablet, and mobile
            browsers) and a separate Windows desktop application. Every feature is
            designed to support human judgement without claiming guaranteed
            security verdicts.
          </p>
        </div>
      </section>

      {/* Project Objectives */}
      <section className="border-b border-[#212B38] py-10">
        <h2 className="font-display text-xl font-bold text-[#EEF2F6]">
          Project Objectives
        </h2>
        <ol className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {OBJECTIVES.map((obj, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3.5 rounded-lg border border-[#212B38] bg-[#10151C] p-5 text-sm leading-relaxed text-[#CBD5E1]"
            >
              <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                {String(idx + 1).padStart(2, '0')}.
              </span>
              <span>{obj}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Intended Beneficiaries */}
      <section className="border-b border-[#212B38] py-10">
        <div className="flex items-center gap-2.5">
          <Users className="h-5 w-5 text-cyan-400" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-[#EEF2F6]">
            Intended Beneficiaries
          </h2>
        </div>
        <div className="mt-5 divide-y divide-[#212B38] border-y border-[#212B38]">
          {BENEFICIARIES.map((b) => (
            <div
              key={b.group}
              className="grid grid-cols-1 gap-2 py-4 md:grid-cols-12 md:items-baseline"
            >
              <h3 className="text-sm font-semibold text-[#EEF2F6] md:col-span-4">
                {b.group}
              </h3>
              <p className="text-sm leading-relaxed text-[#9AA7B8] md:col-span-8">
                {b.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How the System Works & Architecture */}
      <section className="border-b border-[#212B38] py-10">
        <div className="flex items-center gap-2.5">
          <Cpu className="h-5 w-5 text-emerald-400" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-[#EEF2F6]">
            How the System Works (Hybrid-Ready Architecture)
          </h2>
        </div>
        <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#9AA7B8]">
          CyberAware separates presentation, educational content, detection rules,
          and API integration into clean modules so a supervised machine-learning
          classifier can be attached without rewriting the web interface.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5">
            <p className="font-mono text-xs text-cyan-400">Layer 01 · Active Now</p>
            <h3 className="mt-1.5 font-display text-base font-semibold text-[#EEF2F6]">
              Responsive Web Interface
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#9AA7B8]">
              Built with React, TypeScript, and Tailwind CSS. Delivers the Threat
              Library, Message Analyser, safe URL Checker, Scenario Quiz, Daily
              Tips, and Emergency Help Centre across desktop, tablet, and mobile
              browsers.
            </p>
          </div>

          <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5">
            <p className="font-mono text-xs text-emerald-400">
              Layer 02 · Active Now
            </p>
            <h3 className="mt-1.5 font-display text-base font-semibold text-[#EEF2F6]">
              Explainable Rule-Based Engine
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#9AA7B8]">
              Runs locally in memory to inspect submitted text and URL syntax for
              observable scam patterns (OTP/UPI requests, KYC suspension threats,
              lookalike domains, IP hosts, shorteners) with transparent reasons.
            </p>
          </div>

          <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5">
            <p className="font-mono text-xs text-amber-300">
              Layer 03 · Integration-Ready
            </p>
            <h3 className="mt-1.5 font-display text-base font-semibold text-[#EEF2F6]">
              Future FastAPI + scikit-learn Backend
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#9AA7B8]">
              The analysis client supports configuring{' '}
              <code className="font-mono text-[#CBD5E1]">VITE_FASTAPI_BASE_URL</code>{' '}
              to connect a Python FastAPI service running an evaluated scikit-learn
              text classifier alongside the rule-based layer. When offline, local
              rule-based detection operates transparently.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy & Security Charter */}
      <section className="py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#EEF2F6]">
                Privacy &amp; Safety Safeguards
              </h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
              {PRIVACY_PRINCIPLES.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-[#212B38] bg-[#10151C] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-emerald-400">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-[#EEF2F6]">
                  Explore CyberAware Tools
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA7B8]">
                Try inspecting a demonstration message or link, or test your
                awareness with realistic Indian scam scenarios.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('analyser')}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#06110D] transition-colors hover:bg-emerald-400"
              >
                <span>Open Message Analyser</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('url-checker')}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#2F3D4F] bg-[#161D26] px-4 py-2 text-xs font-semibold text-[#EEF2F6] transition-colors hover:border-[#42556E]"
              >
                <span>Open URL Checker</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <DisclaimerNotice />
        </div>
      </section>
    </div>
  );
}
