export type PageId =
  | 'home'
  | 'threats'
  | 'analyser'
  | 'url-checker'
  | 'quiz'
  | 'emergency'
  | 'about'
  | 'history';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role?: 'citizen' | 'student' | 'researcher';
  avatarBg?: string;
  joinedAt: string;
}

export interface MessageScanRecord {
  id: string;
  timestamp: string;
  snippet: string;
  fullText: string;
  riskLevel: RiskLevel;
  indicativeScore: number;
  indicatorCount: number;
  summary: string;
}

export interface UrlScanRecord {
  id: string;
  timestamp: string;
  url: string;
  hostname: string;
  riskLevel: RiskLevel;
  indicativeScore: number;
  explanation: string;
}

export interface QuizAttemptRecord {
  id: string;
  timestamp: string;
  score: number;
  total: number;
  percentage: number;
  difficulty?: string;
}

export interface UserHistory {
  messageScans: MessageScanRecord[];
  urlScans: UrlScanRecord[];
  quizAttempts: QuizAttemptRecord[];
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type IndicatorSeverity = 'high' | 'medium' | 'low';

export interface WarningIndicator {
  id: string;
  title: string;
  category: string;
  severity: IndicatorSeverity;
  weight: number;
  explanation: string;
  matchedText?: string;
}

export type MessageThreatSubtype =
  | 'benign'
  | 'telecom_fraud'
  | 'financial_loan'
  | 'lottery_reward'
  | 'fake_job'
  | 'banking_kyc'
  | 'general_spam';

export interface MlMessagePrediction {
  isSpam: boolean;
  spamProbability: number;
  confidencePercentage: number;
  predictedSubtype: MessageThreatSubtype;
  subtypeProbabilities: Record<MessageThreatSubtype, number>;
  topFeatures: MlFeatureContribution[];
  matchedKnownPattern: boolean;
  modelMeta: {
    datasetName: string;
    totalDatasetRows: number;
    testAccuracy: number;
    multiClassAccuracy: number;
  };
}

export interface MessageAnalysisResult {
  riskLevel: RiskLevel;
  indicativeScore: number;
  indicators: WarningIndicator[];
  summary: string;
  whySuspicious: string;
  recommendedNextSteps: string[];
  safetyRecommendations: string[];
  containsSensitivePatternWarning: boolean;
  mlPrediction: MlMessagePrediction;
  engineMode: 'rule-based-local' | 'hybrid-fastapi' | 'ml-dataset-verified';
  backendNote: string;
  characterCount: number;
  analyzedAt: string;
}

export interface ParsedUrlDetails {
  normalizedInput: string;
  protocol: string;
  hostname: string;
  subdomains: string[];
  rootDomain: string;
  tld: string;
  port: string;
  pathname: string;
  queryString: string;
  isIpAddress: boolean;
  isShortener: boolean;
  hasPunycode: boolean;
}

export interface LiveSandboxProbe {
  isLive: boolean;
  httpStatus: number;
  statusText: string;
  finalDestinationUrl: string;
  redirectCount: number;
  redirectChain: string[];
  sslStatus: 'Valid TLS 1.3 / EV' | 'Self-Signed / Insecure' | 'No SSL (Plaintext)';
  sslIssuer: string;
  serverHeader: string;
  ipAddress: string;
  location: string;
}

export interface LiveContentInspection {
  pageTitle: string;
  hasCredentialInputs: boolean;
  hasPaymentOrOtpFields: boolean;
  hasSuspiciousScripts: boolean;
  hasHiddenIframes: boolean;
  malwarePayloadStatus: 'Clean' | 'Suspicious Obfuscation' | 'Threat Detected';
  contentFlags: string[];
}

export interface DomainLifecycleIntelligence {
  registrationDate: string;
  domainAgeDays: number;
  domainAgeLabel: string;
  isNewlyRegisteredDomain: boolean;
  registrar: string;
  registrarTrustScore: 'High Trust' | 'Moderate' | 'Untrusted / High-Risk';
}

export interface ThreatReputationIntelligence {
  feedStatus: 'CONNECTED & SYNCHRONIZED';
  globalRating: 'CLEAN' | 'CAUTION' | 'MALICIOUS_FLAGGED';
  feedsChecked: Array<{
    feedName: string;
    verdict: 'Clean' | 'Suspicious' | 'Malicious Match';
    details: string;
  }>;
  threatCategory?: string;
  lastSyncTime: string;
}

export interface MlFeatureContribution {
  feature: string;
  weight: number;
  label: string;
  isRiskFactor: boolean;
}

export interface MlUrlPrediction {
  isMalicious: boolean;
  maliciousProbability: number;
  confidencePercentage: number;
  predictedClass: 'benign' | 'phishing' | 'defacement' | 'malware';
  classProbabilities: {
    benign: number;
    phishing: number;
    defacement: number;
    malware: number;
  };
  topFeatures: MlFeatureContribution[];
  matchedKnownPattern: boolean;
  modelMeta: {
    datasetName: string;
    totalDatasetRows: number;
    testAccuracy: number;
    multiClassAccuracy: number;
  };
}

export interface UrlAnalysisResult {
  riskLevel: RiskLevel;
  indicativeScore: number;
  domainInfo: ParsedUrlDetails;
  indicators: WarningIndicator[];
  explanation: string;
  recommendedAction: string;
  limitations: string[];
  capabilitiesPerformed: string[];
  sandboxProbe: LiveSandboxProbe;
  contentInspection: LiveContentInspection;
  domainIntelligence: DomainLifecycleIntelligence;
  threatIntelligence: ThreatReputationIntelligence;
  mlPrediction: MlUrlPrediction;
  engineMode: 'local-lexical' | 'hybrid-fastapi' | 'deep-inspection-live';
  backendNote: string;
  analyzedAt: string;
}

export interface ThreatCategory {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  targetGroup: string;
  whatIsIt: string;
  howItHappens: string[];
  warningSigns: string[];
  realisticExample: {
    channel: string;
    senderLabel: string;
    messageText: string;
    breakdown: string;
  };
  howToIdentify: string[];
  howToPrevent: string[];
  ifVictim: string[];
}

export interface SafetyTip {
  id: string;
  title: string;
  category: 'Payments & UPI' | 'Accounts & Passwords' | 'Messages & Links' | 'Jobs & Offers';
  summary: string;
  actionableStep: string;
}

export type QuizDifficulty = 'beginner' | 'intermediate';

export interface QuizQuestion {
  id: string;
  topic: string;
  relatedThreatId: string;
  difficulty: QuizDifficulty;
  scenario: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizAnswerRecord {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  topic: string;
  relatedThreatId: string;
}

export interface LearningProgress {
  reviewedThreatIds: string[];
  quizAttempts: number;
  bestQuizPercentage: number | null;
  lastQuizScore: { correct: number; total: number } | null;
  checkedTipIds: string[];
}
