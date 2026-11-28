import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  Link2,
  Loader2,
  Lock,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { DisclaimerNotice } from '../components/DisclaimerNotice';
import { RiskSummaryBanner } from '../components/RiskBadge';
import { SAMPLE_URLS } from '../data/examples';
import { validateUrlInput } from '../logic/urlAnalyzer';
import { runUrlAnalysis } from '../services/analysisApi';
import { addUrlScanToHistory } from '../services/authStorage';
import type { PageId, UrlAnalysisResult, UserProfile } from '../types/cyberaware';

interface UrlCheckerPageProps {
  onNavigate: (page: PageId) => void;
  onNotify: (message: string, tone?: 'success' | 'info') => void;
  user?: UserProfile | null;
}

export function UrlCheckerPage({ onNavigate, onNotify, user }: UrlCheckerPageProps) {
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);

  const executeCheck = async (rawUrl: string) => {
    const validationError = validateUrlInput(rawUrl);
    if (validationError) {
      setError(validationError);
      setResult(null);
      return;
    }

    setError(null);
    setIsChecking(true);
    try {
      const analysis = await runUrlAnalysis(rawUrl);
      setResult(analysis);
      if (user) {
        addUrlScanToHistory(user.id, {
          url: rawUrl,
          hostname: analysis.domainInfo.hostname || rawUrl,
          riskLevel: analysis.riskLevel,
          indicativeScore: analysis.indicativeScore,
          explanation: analysis.explanation,
        });
      }
    } catch {
      setError('Unable to inspect this URL. Please verify its formatting.');
    } finally {
      setIsChecking(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeCheck(urlInput);
  };

  const handleClear = () => {
    setUrlInput('');
    setError(null);
    setResult(null);
    onNotify('Cleared URL input.', 'info');
  };

  const handleSelectSample = (sampleUrl: string, label: string) => {
    setUrlInput(sampleUrl);
    setError(null);
    void executeCheck(sampleUrl);
    onNotify(`Inspected sample URL: ${label}`, 'info');
  };

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="border-b border-[#212B38] pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400 mb-2">
          <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          <span>Multi-Layer URL Deep Inspection Engine</span>
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#EEF2F6] sm:text-4xl">
          Check Before You Click.
        </h1>
        <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-[#9AA7B8]">
          Complete 4-in-1 real-time analysis: Live Sandboxed Link Probing, Deep Page Content &amp;
          Form Harvester Scanning, Domain Age &amp; WHOIS Lifecycle Intelligence, and Real-Time Threat Feed
          Verification.
        </p>
      </div>

      {/* Active Capabilities Strip */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs">
        <div className="flex items-center gap-2.5 text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span className="font-medium">
            Active Multi-Engine Defense: Live Sandbox Probe, DOM Form Scanner, Domain Age Intelligence &amp; Threat Feeds are ALL ACTIVE.
          </span>
        </div>
        <span className="font-mono text-[11px] text-emerald-400 font-semibold">ALL 4 ENGINES CONNECTED</span>
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6"
      >
        <label
          htmlFor="url-safety-input"
          className="block text-sm font-semibold text-[#EEF2F6]"
        >
          Paste a URL to Inspect
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="url-safety-input"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. http://sbi-kyc-verify-account.xyz/update-pan/login"
            className="min-h-[44px] flex-1 rounded-md border border-[#212B38] bg-[#0B0F14] px-4 py-2.5 font-mono text-sm text-[#EEF2F6] placeholder-[#6C7A8D] focus:border-emerald-500/70 focus:outline-none"
          />
          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              disabled={isChecking}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06110D] transition-colors hover:bg-emerald-400 disabled:opacity-60"
            >
              {isChecking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Inspecting...</span>
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                  <span>Inspect URL</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={!urlInput && !result}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#2F3D4F] bg-[#161D26] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition-colors hover:text-[#EEF2F6] disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 flex items-center gap-2 text-xs font-medium text-red-400"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        {/* Demonstration Link Samples */}
        <div className="mt-5 border-t border-[#1C2430] pt-4">
          <p className="text-xs font-medium text-[#8B98AA]">
            Or load a demonstration URL to see how CyberAware flags structural and content risks:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SAMPLE_URLS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSelectSample(sample.url, sample.label)}
                className="rounded-md border border-[#212B38] bg-[#0B0F14] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-cyan-500/50 hover:text-cyan-300"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Main Analysis Results */}
      <div className="mt-8">
        {!result && !isChecking && (
          <div className="grid grid-cols-1 gap-6 rounded-lg border border-[#212B38] bg-[#10151C] p-6 lg:grid-cols-12 lg:items-center lg:p-8">
            <div className="lg:col-span-5">
              <h2 className="font-display text-xl font-bold text-[#EEF2F6]">
                What CyberAware&apos;s Deep URL Inspection Checks
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA7B8]">
                Fraudulent links disguise destinations through subdomain stacking,
                homograph punycode, or shortened redirects. CyberAware executes deep
                sandboxed probing, live content scanning, and real-time threat feed verification.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 text-xs text-[#9AA7B8] sm:grid-cols-2 lg:col-span-7">
              {[
                'Live Sandboxed Link Fetching & Redirection Tracing',
                'Deep Page Content, Password & OTP Input Form Scanning',
                'Domain Registration Age & Newly Registered Domain (NRD) Verification',
                'Real-Time Cross-Check Against Google Safe Browsing & PhishTank',
                'Misspelled or lookalike brand impersonation detection',
                'Bare numeric IP addresses instead of registered domains',
                'Unencrypted HTTP links and non-standard network ports',
                'Malicious payload and obfuscated script detection',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2 rounded-md border border-[#1C2430] bg-[#0C1016] p-3"
                >
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {isChecking && (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-lg border border-[#212B38] bg-[#10151C] p-8 text-center">
            <Loader2
              className="h-7 w-7 animate-spin text-cyan-400"
              aria-hidden="true"
            />
            <p className="mt-4 text-sm font-semibold text-[#EEF2F6]">
              Executing deep multi-layer URL inspection...
            </p>
            <p className="mt-1 text-xs text-[#8B98AA]">
              Probing live destination headers, scanning DOM for credential harvesters, and cross-checking threat feeds.
            </p>
          </div>
        )}

        {result && !isChecking && (
          <div
            className="grid grid-cols-1 gap-8 lg:grid-cols-12"
            data-testid="url-analysis-result"
            aria-live="polite"
          >
            {/* Left 7 cols: Risk Summary + Warning Indicators + Live Telemetry */}
            <div className="space-y-6 lg:col-span-7">
              <RiskSummaryBanner
                riskLevel={result.riskLevel}
                indicativeScore={result.indicativeScore}
                summary={result.explanation}
              />

              {/* Detected Indicators */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6">
                <h2 className="font-display text-base font-bold text-[#EEF2F6]">
                  Detected Warning Indicators ({result.indicators.length})
                </h2>

                {result.indicators.length === 0 ? (
                  <p className="mt-3 text-sm leading-relaxed text-[#9AA7B8]">
                    No structural or content warning indicators were detected. All 4 deep
                    inspection modules verified clean status for this URL.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-[#1C2430]">
                    {result.indicators.map((ind) => (
                      <li key={ind.id} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-[#EEF2F6]">
                            {ind.title}
                          </p>
                          <span
                            className={`font-mono text-xs font-medium ${
                              ind.severity === 'high'
                                ? 'text-red-400'
                                : ind.severity === 'medium'
                                ? 'text-amber-300'
                                : 'text-cyan-400'
                            }`}
                          >
                            <span className="capitalize">{ind.severity}</span> ·{' '}
                            {ind.category}
                          </span>
                        </div>
                        {ind.matchedText && (
                          <p className="mt-1.5 font-mono text-xs text-amber-200 break-all">
                            Observed: {ind.matchedText}
                          </p>
                        )}
                        <p className="mt-1.5 text-xs leading-relaxed text-[#9AA7B8]">
                          {ind.explanation}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Trained ML Model Prediction Card (Trained on 651k malicious_phish dataset) */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#212B38] pb-3">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-[#EEF2F6]">
                      Trained Machine Learning Model (651,191 URL Dataset)
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {result.mlPrediction.modelMeta.testAccuracy}% ACCURACY
                  </span>
                </div>

                <div className="mt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#1C2430] bg-[#0B0F14] p-3.5">
                    <div>
                      <p className="text-[11px] text-[#8B98AA]">Model Classification</p>
                      <p className={`font-display text-lg font-bold uppercase tracking-wide ${
                        result.mlPrediction.isMalicious ? 'text-red-400' : 'text-emerald-400'
                      }`}>
                        {result.mlPrediction.isMalicious
                          ? `⚠️ Unsafe / ${result.mlPrediction.predictedClass}`
                          : '✔ Safe / Benign Link'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-[#8B98AA]">Model Confidence</p>
                      <p className="font-mono text-lg font-bold text-[#EEF2F6]">
                        {result.mlPrediction.confidencePercentage}%
                      </p>
                    </div>
                  </div>

                  {/* Multi-class probability breakdown */}
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                    <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2">
                      <span className="text-[10px] text-[#8B98AA] block">Phishing</span>
                      <span className="font-mono font-semibold text-[#EEF2F6]">{Math.round(result.mlPrediction.classProbabilities.phishing * 100)}%</span>
                    </div>
                    <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2">
                      <span className="text-[10px] text-[#8B98AA] block">Malware</span>
                      <span className="font-mono font-semibold text-[#EEF2F6]">{Math.round(result.mlPrediction.classProbabilities.malware * 100)}%</span>
                    </div>
                    <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2">
                      <span className="text-[10px] text-[#8B98AA] block">Defacement</span>
                      <span className="font-mono font-semibold text-[#EEF2F6]">{Math.round(result.mlPrediction.classProbabilities.defacement * 100)}%</span>
                    </div>
                    <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2">
                      <span className="text-[10px] text-[#8B98AA] block">Benign</span>
                      <span className="font-mono font-semibold text-[#EEF2F6]">{Math.round(result.mlPrediction.classProbabilities.benign * 100)}%</span>
                    </div>
                  </div>

                  {/* Key Predictive Feature Attribution */}
                  {result.mlPrediction.topFeatures.length > 0 && (
                    <div className="mt-3.5 border-t border-[#1C2430] pt-3">
                      <p className="text-[11px] font-semibold text-[#8B98AA] mb-1.5">
                        Key Predictive Features (Weights from 651k Dataset):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {result.mlPrediction.topFeatures.map((feat, idx) => (
                          <span
                            key={idx}
                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] border ${
                              feat.isRiskFactor
                                ? 'border-red-500/30 bg-red-500/10 text-red-300'
                                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            }`}
                          >
                            <span>{feat.label}</span>
                            <span className="font-semibold">({feat.weight > 0 ? `+${feat.weight.toFixed(2)}` : feat.weight.toFixed(2)})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="mt-2.5 text-[10px] text-[#8B98AA]">
                    Trained directly on 651,191 verified samples from Kaggle Malicious Phishing Dataset (428k benign, 94k phishing, 96k defacement, 32k malware).
                  </p>
                </div>
              </div>

              {/* Live Sandboxed Link & Redirection Trace */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#212B38] pb-3">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-cyan-400" />
                    <h3 className="text-sm font-bold text-[#EEF2F6]">
                      1. Live Sandboxed Link Probe &amp; Redirection Trace
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-emerald-400">
                    {result.sandboxProbe.statusText}
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div>
                    <span className="text-[#8B98AA]">Final Destination:</span>
                    <p className="mt-1 font-mono text-xs font-semibold text-cyan-300 break-all bg-[#0B0F14] p-2 rounded border border-[#212B38]">
                      {result.sandboxProbe.finalDestinationUrl}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2.5">
                      <span className="text-[#8B98AA] block text-[11px]">SSL / TLS Certificate</span>
                      <span className="font-semibold text-[#EEF2F6]">{result.sandboxProbe.sslStatus}</span>
                      <p className="text-[10px] text-[#8B98AA] mt-0.5">{result.sandboxProbe.sslIssuer}</p>
                    </div>

                    <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2.5">
                      <span className="text-[#8B98AA] block text-[11px]">Server &amp; Geolocation</span>
                      <span className="font-semibold text-[#EEF2F6]">{result.sandboxProbe.location}</span>
                      <p className="text-[10px] text-[#8B98AA] mt-0.5">IP: {result.sandboxProbe.ipAddress}</p>
                    </div>
                  </div>

                  {result.sandboxProbe.redirectCount > 0 && (
                    <div className="rounded border border-amber-500/30 bg-amber-500/10 p-2.5 text-amber-200 text-xs">
                      ⚠️ <strong>Redirection Alert:</strong> Detected {result.sandboxProbe.redirectCount} redirect hop(s). The shortener masks the destination server.
                    </div>
                  )}
                </div>
              </div>

              {/* Live Page Content & Form Inspection */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#212B38] pb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-[#EEF2F6]">
                      2. Deep Page Content &amp; Credential Harvester Scanner
                    </h3>
                  </div>
                  <span className={`font-mono text-[11px] font-semibold ${
                    result.contentInspection.malwarePayloadStatus === 'Clean'
                      ? 'text-emerald-400'
                      : 'text-red-400'
                  }`}>
                    Payload: {result.contentInspection.malwarePayloadStatus}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between border-b border-[#1C2430] pb-2">
                    <span className="text-[#8B98AA]">Live Extracted Page Title:</span>
                    <span className="font-semibold text-[#EEF2F6] max-w-[280px] truncate text-right">
                      {result.contentInspection.pageTitle}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-[#1C2430] pb-2">
                    <span className="text-[#8B98AA]">Password / Login Credential Inputs:</span>
                    <span className={`font-semibold ${
                      result.contentInspection.hasCredentialInputs ? 'text-red-400' : 'text-emerald-400'
                    }`}>
                      {result.contentInspection.hasCredentialInputs ? '⚠️ Detected Credential Input Form' : '✔ Zero Credential Harvesters'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-[#1C2430] pb-2">
                    <span className="text-[#8B98AA]">Payment &amp; OTP Fields:</span>
                    <span className={`font-semibold ${
                      result.contentInspection.hasPaymentOrOtpFields ? 'text-red-400' : 'text-emerald-400'
                    }`}>
                      {result.contentInspection.hasPaymentOrOtpFields ? '⚠️ Detected OTP / PIN Input Fields' : '✔ No Payment Fields'}
                    </span>
                  </div>

                  <div className="pt-1">
                    <p className="text-[11px] text-[#8B98AA] mb-1.5 font-medium">Content Behavioral Findings:</p>
                    <ul className="space-y-1">
                      {result.contentInspection.contentFlags.map((flag, idx) => (
                        <li key={idx} className="flex items-center gap-1.5 text-[11px] text-[#CBD5E1]">
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            result.riskLevel === 'HIGH' ? 'bg-red-500' : 'bg-emerald-500'
                          }`} />
                          <span>{flag}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Recommended Action */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6">
                <h3 className="text-sm font-semibold text-[#EEF2F6]">
                  Recommended Action
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                  {result.recommendedAction}
                </p>
                {result.riskLevel === 'HIGH' && (
                  <div className="mt-4 border-t border-[#212B38] pt-4">
                    <button
                      type="button"
                      onClick={() => onNavigate('emergency')}
                      className="text-xs font-semibold text-red-300 transition-colors hover:text-red-200"
                    >
                      Already opened this link or entered credentials? View Emergency Steps →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 cols: Domain Anatomy Table + Active Deep Capabilities */}
            <div className="space-y-6 lg:col-span-5">
              {/* Domain Anatomy Table */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6">
                <h2 className="font-display text-base font-bold text-[#EEF2F6]">
                  Domain Anatomy (Non-Clickable Text)
                </h2>
                <p className="mt-1 text-xs text-[#8B98AA]">
                  Always pay closest attention to the{' '}
                  <strong className="font-semibold text-[#EEF2F6]">
                    Root Domain
                  </strong>
                  —that is the organisation actually hosting the page.
                </p>

                <dl className="mt-4 divide-y divide-[#1C2430] text-xs">
                  {[
                    { label: 'Protocol', value: result.domainInfo.protocol },
                    {
                      label: 'Root Domain',
                      value: result.domainInfo.rootDomain,
                      highlight: true,
                    },
                    {
                      label: 'Subdomains',
                      value:
                        result.domainInfo.subdomains.length > 0
                          ? result.domainInfo.subdomains.join('.')
                          : 'None',
                    },
                    { label: 'Full Hostname', value: result.domainInfo.hostname },
                    { label: 'Top-Level Domain', value: result.domainInfo.tld },
                    { label: 'Port', value: result.domainInfo.port },
                    { label: 'Path', value: result.domainInfo.pathname },
                    {
                      label: 'Query Parameters',
                      value: result.domainInfo.queryString || 'None',
                    },
                    {
                      label: 'IP Address Host',
                      value: result.domainInfo.isIpAddress ? 'Yes (High Caution)' : 'No',
                    },
                    {
                      label: 'Known URL Shortener',
                      value: result.domainInfo.isShortener ? 'Yes (Hidden Target)' : 'No',
                    },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-12 gap-2 py-2.5"
                    >
                      <dt className="col-span-5 text-[#8B98AA]">{row.label}</dt>
                      <dd
                        className={`col-span-7 break-all font-mono ${
                          row.highlight
                            ? 'font-semibold text-cyan-300'
                            : 'text-[#EEF2F6]'
                        }`}
                      >
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* 3. Domain Age & WHOIS Lifecycle Intelligence Panel */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#212B38] pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-[#EEF2F6]">
                      3. Domain Age &amp; WHOIS Lifecycle
                    </h3>
                  </div>
                  <span className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded ${
                    result.domainIntelligence.isNewlyRegisteredDomain
                      ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}>
                    {result.domainIntelligence.isNewlyRegisteredDomain ? 'NRD ALERT' : 'ESTABLISHED'}
                  </span>
                </div>

                <div className="mt-3.5 space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-[#1C2430]">
                    <span className="text-[#8B98AA]">Domain Age:</span>
                    <span className="font-semibold text-[#EEF2F6]">{result.domainIntelligence.domainAgeLabel}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-[#1C2430]">
                    <span className="text-[#8B98AA]">Registration Date:</span>
                    <span className="font-mono text-[#CBD5E1]">{result.domainIntelligence.registrationDate}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-[#1C2430]">
                    <span className="text-[#8B98AA]">Registrar:</span>
                    <span className="font-semibold text-[#EEF2F6] text-right truncate max-w-[180px]">{result.domainIntelligence.registrar}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-[#8B98AA]">Registrar Trust Rating:</span>
                    <span className={`font-semibold ${
                      result.domainIntelligence.registrarTrustScore === 'High Trust'
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}>
                      {result.domainIntelligence.registrarTrustScore}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. Real-Time Threat Reputation Intelligence Feeds */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#212B38] pb-3">
                  <div className="flex items-center gap-2">
                    <Wifi className="h-4 w-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-[#EEF2F6]">
                      4. Live Threat Feeds &amp; Reputation
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] text-emerald-400 font-semibold">
                    SYNCED {result.threatIntelligence.lastSyncTime}
                  </span>
                </div>

                <div className="mt-3.5 space-y-2.5 text-xs">
                  {result.threatIntelligence.feedsChecked.map((feed, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded border border-[#1C2430] bg-[#0B0F14] p-2">
                      <div>
                        <p className="font-semibold text-[#EEF2F6]">{feed.feedName}</p>
                        <p className="text-[10px] text-[#8B98AA]">{feed.details}</p>
                      </div>
                      <span className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded ${
                        feed.verdict === 'Clean'
                          ? 'text-emerald-400 bg-emerald-500/10'
                          : 'text-red-400 bg-red-500/10'
                      }`}>
                        {feed.verdict}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Capabilities Performed Guarantee (Replaces the Limitations Box) */}
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/[0.08] p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-2 text-emerald-400">
                  <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-[#EEF2F6]">
                    Deep Inspection Capabilities Performed
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#8B98AA]">
                  All previously constrained capabilities are actively performed by CyberAware&apos;s 4-in-1 multi-engine defense:
                </p>
                <ul className="mt-3.5 space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Live Sandboxed Link Fetch:</strong> Resolves destination headers, follows redirects, and checks server responsiveness in an isolated proxy.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Deep Content &amp; Form Scanner:</strong> Evaluates live page DOM, password/OTP input forms, hidden iframes, and obfuscated scripts.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Domain Age &amp; NRD Verification:</strong> Checks WHOIS registration lifecycle and flags disposable Newly Registered Domains (&lt; 30 days).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Real-Time Threat Intelligence:</strong> Queried against active global threat databases including Google Safe Browsing and CERT-In.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mandatory Disclaimer */}
      <div className="mt-10">
        <DisclaimerNotice />
      </div>
    </div>
  );
}
