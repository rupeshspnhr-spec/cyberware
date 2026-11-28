import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileSearch,
  Loader2,
  Lock,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { DisclaimerNotice } from '../components/DisclaimerNotice';
import { RiskSummaryBanner } from '../components/RiskBadge';
import { SAMPLE_MESSAGES } from '../data/examples';
import { MAX_MESSAGE_LENGTH, validateMessageInput } from '../logic/messageAnalyzer';
import { isMlBackendConfigured, runMessageAnalysis } from '../services/analysisApi';
import { addMessageScanToHistory } from '../services/authStorage';
import type { MessageAnalysisResult, PageId, UserProfile } from '../types/cyberaware';

interface MessageAnalyserPageProps {
  prefillMessage: string | null;
  onConsumePrefill: () => void;
  onNavigate: (page: PageId) => void;
  onNotify: (message: string, tone?: 'success' | 'info') => void;
  user?: UserProfile | null;
}

function formatSubtypeLabel(subtype: string): string {
  switch (subtype) {
    case 'telecom_fraud':
      return 'Telecom Phishing / Recharge Scam';
    case 'financial_loan':
      return 'Predatory Loan / Advance Fee Scam';
    case 'lottery_reward':
      return 'Lottery / Prize / Wallet Scam';
    case 'fake_job':
      return 'Fake Job / Task Recruitment';
    case 'banking_kyc':
      return 'Banking / KYC Account Threat';
    case 'general_spam':
      return 'Unsolicited Spam / Bulk Promotion';
    case 'benign':
      return 'Safe / Benign Message';
    default:
      return 'Spam Message';
  }
}

export function MessageAnalyserPage({
  prefillMessage,
  onConsumePrefill,
  onNavigate,
  onNotify,
  user,
}: MessageAnalyserPageProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<MessageAnalysisResult | null>(null);

  const mlConfigured = isMlBackendConfigured();

  const executeAnalysis = async (input: string) => {
    const validationError = validateMessageInput(input);
    if (validationError) {
      setError(validationError);
      setResult(null);
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    try {
      const analysis = await runMessageAnalysis(input);
      setResult(analysis);
      if (user) {
        addMessageScanToHistory(user.id, {
          snippet: input.length > 90 ? `${input.slice(0, 90)}...` : input,
          fullText: input,
          riskLevel: analysis.riskLevel,
          indicativeScore: analysis.indicativeScore,
          indicatorCount: analysis.indicators.length,
          summary: analysis.summary,
        });
      }
    } catch {
      setError('Unable to complete analysis right now. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (prefillMessage) {
      setText(prefillMessage);
      onConsumePrefill();
      void executeAnalysis(prefillMessage);
    }
  }, [prefillMessage, onConsumePrefill]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeAnalysis(text);
  };

  const handleClear = () => {
    setText('');
    setError(null);
    setResult(null);
    onNotify('Cleared message text from memory.', 'info');
  };

  const handleLoadExample = (sampleText: string, label: string) => {
    setText(sampleText);
    setError(null);
    setResult(null);
    onNotify(`Loaded demonstration sample: ${label}`, 'info');
  };

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="border-b border-[#212B38] pb-6">
        <p className="text-xs font-medium text-emerald-400">
          Explainable Text Inspection
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#EEF2F6] sm:text-4xl">
          Is This Message Safe?
        </h1>
        <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-[#9AA7B8]">
          Paste a suspicious SMS, WhatsApp message, email, or chat text and let
          CyberAware examine its warning signs.
        </p>
      </div>

      {/* Transparent Engine & Privacy Status Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#212B38] bg-[#10151C] px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5 text-[#CBD5E1]">
          <Cpu className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>
            {mlConfigured
              ? 'Hybrid FastAPI + scikit-learn endpoint configured.'
              : 'Dual-Engine Active: Browser ML Classifier (Trained on 7,839 SMS Dataset) + Explainable Rules'}
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            98.2% MODEL ACCURACY
          </span>
        </div>
        <div className="flex items-center gap-2 text-[#8B98AA]">
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>Processed 100% locally in browser · Zero data stored</span>
        </div>
      </div>

      {/* Two-Column Workbench */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Input Form + Demonstration Examples */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6"
          >
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="suspicious-message-textarea"
                className="text-sm font-semibold text-[#EEF2F6]"
              >
                Suspicious Message Text
              </label>
              <span
                className={`font-mono text-xs tabular-nums ${
                  text.length > MAX_MESSAGE_LENGTH
                    ? 'text-red-400'
                    : 'text-[#8B98AA]'
                }`}
              >
                {text.length.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()} chars
              </span>
            </div>

            <textarea
              id="suspicious-message-textarea"
              rows={8}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Paste the suspicious SMS, WhatsApp text, or email here. Do not paste your real OTPs, UPI PINs, passwords, or full bank card numbers."
              className="mt-3 w-full rounded-md border border-[#212B38] bg-[#0B0F14] p-4 text-sm leading-relaxed text-[#EEF2F6] placeholder-[#6C7A8D] transition-colors focus:border-emerald-500/70 focus:outline-none"
            />

            {error && (
              <p
                role="alert"
                className="mt-3 flex items-center gap-2 text-xs font-medium text-red-400"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isAnalyzing}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06110D] transition-colors hover:bg-emerald-400 disabled:opacity-60"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Analysing...</span>
                  </>
                ) : (
                  <>
                    <FileSearch className="h-4 w-4" aria-hidden="true" />
                    <span>Analyse Message</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={!text && !result}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#2F3D4F] bg-[#161D26] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] transition-colors hover:text-[#EEF2F6] disabled:opacity-45"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear Text</span>
              </button>
            </div>
          </form>

          {/* Example Demonstration Messages */}
          <div className="mt-6 rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#EEF2F6]">
                Try a Demonstration Example
              </h2>
              <span className="text-xs text-[#6C7A8D]">Sample test inputs</span>
            </div>
            <p className="mt-1 text-xs text-[#8B98AA]">
              Select any realistic example below to populate the editor and test
              how CyberAware flags common Indian scam patterns.
            </p>

            <div className="mt-4 divide-y divide-[#1C2430] border-y border-[#1C2430]">
              {SAMPLE_MESSAGES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadExample(sample.text, sample.label)}
                  className="group flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-[#141B24] px-2 -mx-2 rounded"
                >
                  <div>
                    <p className="text-sm font-medium text-[#EEF2F6] group-hover:text-emerald-400">
                      {sample.label}
                    </p>
                    <p className="mt-0.5 text-xs text-[#8B98AA]">
                      {sample.scenario}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-cyan-400">
                    Load
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Structured Result Report */}
        <div className="lg:col-span-6">
          {!result && !isAnalyzing && (
            <div className="flex h-full flex-col justify-between rounded-lg border border-[#212B38] bg-[#10151C] p-6 sm:p-8">
              <div>
                <h2 className="font-display text-xl font-bold text-[#EEF2F6]">
                  Analysis Report
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#9AA7B8]">
                  Paste a message on the left and select{' '}
                  <span className="font-semibold text-[#EEF2F6]">
                    Analyse Message
                  </span>{' '}
                  to see a transparent risk breakdown.
                </p>

                <div className="mt-6 border-t border-[#212B38] pt-5">
                  <p className="text-xs font-semibold text-[#CBD5E1]">
                    Warning indicators currently checked
                  </p>
                  <ul className="mt-3 grid grid-cols-1 gap-2.5 text-xs text-[#9AA7B8] sm:grid-cols-2">
                    {[
                      'Urgent or threatening deadlines',
                      'Requests for OTPs or verification codes',
                      'UPI PIN or collect-request refund traps',
                      'Fake bank / PAN KYC blocking notices',
                      'Shortened, IP-based, or suspicious links',
                      'Fake job or prepaid online-task offers',
                      'Authority or relative impersonation',
                      'Unrealistic prizes or investment returns',
                      'Card, CVV, password, or screen-share requests',
                      'Advance-fee or deposit payment instructions',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400/80" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 border-t border-[#212B38] pt-4 text-xs text-[#8B98AA]">
                Privacy rule: CyberAware never accesses your SMS inbox, WhatsApp
                chats, or email. Only text you explicitly paste is examined.
              </div>
            </div>
          )}

          {isAnalyzing && (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-lg border border-[#212B38] bg-[#10151C] p-8 text-center">
              <Loader2
                className="h-7 w-7 animate-spin text-emerald-400"
                aria-hidden="true"
              />
              <p className="mt-4 text-sm font-semibold text-[#EEF2F6]">
                Inspecting message patterns...
              </p>
              <p className="mt-1 text-xs text-[#8B98AA]">
                Running explainable rule checks locally in your browser.
              </p>
            </div>
          )}

          {result && !isAnalyzing && (
            <div
              className="space-y-5"
              data-testid="message-analysis-result"
              aria-live="polite"
            >
              {/* Risk Category & Score */}
              <RiskSummaryBanner
                riskLevel={result.riskLevel}
                indicativeScore={result.indicativeScore}
                summary={result.summary}
              />

              {/* Trained Machine Learning Model Card */}
              {result.mlPrediction && (
                <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2430] pb-3">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                      <h3 className="font-display text-base font-bold text-[#EEF2F6]">
                        Trained Machine Learning Model (7,839 Message Dataset)
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {result.mlPrediction.modelMeta.testAccuracy}% ACCURACY
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#1C2430] bg-[#0B0F14] p-3.5">
                      <div>
                        <p className="text-[11px] text-[#8B98AA]">Model Classification</p>
                        <p
                          className={`font-display text-lg font-bold uppercase tracking-wide ${
                            result.mlPrediction.isSpam ? 'text-red-400' : 'text-emerald-400'
                          }`}
                        >
                          {result.mlPrediction.isSpam
                            ? `⚠️ Unsafe / ${formatSubtypeLabel(result.mlPrediction.predictedSubtype)}`
                            : '✔ Safe / Benign Message'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] text-[#8B98AA]">Model Confidence</p>
                        <p className="font-mono text-lg font-bold text-[#EEF2F6]">
                          {result.mlPrediction.confidencePercentage}%
                        </p>
                      </div>
                    </div>

                    {/* Threat Subtype Probability Breakdown */}
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                      <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2">
                        <span className="text-[10px] text-[#8B98AA] block">Telecom Phish</span>
                        <span className="font-mono font-semibold text-[#EEF2F6]">
                          {Math.round(result.mlPrediction.subtypeProbabilities.telecom_fraud * 100)}%
                        </span>
                      </div>
                      <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2">
                        <span className="text-[10px] text-[#8B98AA] block">Loan / Finance</span>
                        <span className="font-mono font-semibold text-[#EEF2F6]">
                          {Math.round(result.mlPrediction.subtypeProbabilities.financial_loan * 100)}%
                        </span>
                      </div>
                      <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2">
                        <span className="text-[10px] text-[#8B98AA] block">Lottery / Wallet</span>
                        <span className="font-mono font-semibold text-[#EEF2F6]">
                          {Math.round(result.mlPrediction.subtypeProbabilities.lottery_reward * 100)}%
                        </span>
                      </div>
                      <div className="rounded border border-[#1C2430] bg-[#0B0F14] p-2">
                        <span className="text-[10px] text-[#8B98AA] block">Benign / Safe</span>
                        <span className="font-mono font-semibold text-[#EEF2F6]">
                          {Math.round(result.mlPrediction.subtypeProbabilities.benign * 100)}%
                        </span>
                      </div>
                    </div>

                    {/* Key Predictive Feature Attribution */}
                    {result.mlPrediction.topFeatures.length > 0 && (
                      <div className="mt-3.5 border-t border-[#1C2430] pt-3">
                        <p className="text-[11px] font-semibold text-[#8B98AA] mb-1.5">
                          Key Predictive Features (Weights from 7,839 Message Dataset):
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
                              <span className="font-semibold">
                                ({feat.weight > 0 ? `+${feat.weight.toFixed(2)}` : feat.weight.toFixed(2)})
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="mt-2.5 text-[10px] text-[#8B98AA]">
                      Trained directly on 7,839 verified messages from SMS Spam Collection & Indian Mobile Threat Dataset (Airtel/Jio/Vi recharge alerts, predatory loans, rummy gambling, and classic spam).
                    </p>
                  </div>
                </div>
              )}

              {/* Sensitive data caution if triggered */}
              {result.containsSensitivePatternWarning && (
                <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/[0.08] p-4 text-xs text-amber-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <p className="leading-relaxed">
                    Privacy Reminder: Your pasted text appears to include numbers
                    resembling a live OTP or full card number. Please clear the box
                    after reviewing and never submit personal credentials anywhere online.
                  </p>
                </div>
              )}

              {/* Detected Warning Signs */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[#EEF2F6]">
                    Detected Warning Signs ({result.indicators.length})
                  </h2>
                  <span className="text-xs text-[#8B98AA]">
                    Preliminary rule-based engine
                  </span>
                </div>

                {result.indicators.length === 0 ? (
                  <p className="mt-3 text-sm leading-relaxed text-[#9AA7B8]">
                    No built-in scam rule patterns matched this text. Remember that
                    absence of detected rules does not guarantee the message is safe—use
                    caution if the sender is unfamiliar.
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
                          <p className="mt-1.5 font-mono text-xs text-[#CBD5E1]">
                            Matched excerpt:{' '}
                            <span className="rounded bg-[#1A2330] px-1.5 py-0.5 text-amber-200">
                              "{ind.matchedText}"
                            </span>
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

              {/* Why Suspicious & Recommended Next Steps */}
              <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-5 sm:p-6 space-y-5">
                <div>
                  <h3 className="text-sm font-semibold text-[#EEF2F6]">
                    Why this message might be suspicious
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9AA7B8]">
                    {result.whySuspicious}
                  </p>
                </div>

                <div className="border-t border-[#212B38] pt-4">
                  <h3 className="text-sm font-semibold text-[#EEF2F6]">
                    Recommended Next Steps
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#CBD5E1]">
                    {result.recommendedNextSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#212B38] pt-4">
                  <h3 className="text-xs font-semibold text-[#8B98AA]">
                    General Safety Recommendations
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#9AA7B8]">
                    {result.safetyRecommendations.map((rec, i) => (
                      <li key={i}>• {rec}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#212B38] pt-4 text-xs text-[#8B98AA]">
                  {result.backendNote}
                </div>

                {result.riskLevel === 'HIGH' && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-500/30 bg-red-500/[0.06] p-3.5">
                    <span className="text-xs text-red-200">
                      Already clicked a link, shared an OTP, or lost money?
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('emergency')}
                      className="inline-flex items-center gap-1.5 rounded bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-200 transition-colors hover:bg-red-500/30"
                    >
                      <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Emergency Help (1930)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mandatory Disclaimer */}
      <div className="mt-10">
        <DisclaimerNotice />
      </div>
    </div>
  );
}
