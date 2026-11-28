import { classifyMessageWithMl } from './mlMessageClassifier';
import type {
  IndicatorSeverity,
  MessageAnalysisResult,
  RiskLevel,
  WarningIndicator,
} from '../types/cyberaware';

export const MAX_MESSAGE_LENGTH = 4000;

interface RuleDefinition {
  id: string;
  title: string;
  category: string;
  severity: IndicatorSeverity;
  weight: number;
  patterns: RegExp[];
  explanation: string;
}

const DETECTION_RULES: RuleDefinition[] = [
  {
    id: 'otp-request',
    title: 'Requests One-Time Password (OTP) or verification code',
    category: 'OTP Theft',
    severity: 'high',
    weight: 38,
    patterns: [
      /\b(share|send|forward|tell|enter|provide|reply(?:\s+with)?|read\s+out|verify|confirm|authenticate|validate|submit)\b[^.\n]{0,40}\b(otp|one[\s-]?time\s+password|verification\s+code|6[\s-]?digit\s+code|4[\s-]?digit\s+code|security\s+code)\b/i,
      /\b(otp|one[\s-]?time\s+password)\b[^.\n]{0,35}\b(share|send|verify|confirm|required|needed|immediately|fast)\b/i,
      /\b(give|pass)\s+(me\s+)?(the\s+)?otp\b/i,
    ],
    explanation:
      'Legitimate banks, payment apps, courier companies, and government offices never ask you to share an OTP over SMS, WhatsApp, email, or phone calls. An OTP authorises transactions or account logins.',
  },
  {
    id: 'upi-pin-or-collect',
    title: 'Requests UPI PIN or instructs to approve a payment to receive money',
    category: 'UPI & Payment Fraud',
    severity: 'high',
    weight: 42,
    patterns: [
      /\b(upi\s*pin|mpin|m-pin|atm\s*pin)\b/i,
      /\b(enter|put|type)\b[^.\n]{0,30}\bpin\b[^.\n]{0,40}\b(receive|get|credit|refund|cashback|claim)\b/i,
      /\b(scan|open)\b[^.\n]{0,30}\b(qr|qr\s*code)\b[^.\n]{0,40}\b(receive|get|credit|refund|cashback|money|payment)\b/i,
      /\b(accept|approve|click)\b[^.\n]{0,35}\b(collect\s+request|payment\s+request|pay\s+button)\b[^.\n]{0,40}\b(receive|refund|cashback|credit)\b/i,
      /\b(cashback|refund)\b[^.\n]{0,40}\b(upi\s*pin|scan\s+qr|approve\s+request|pay\s+₹|pay\s+rs)\b/i,
    ],
    explanation:
      'You NEVER need to enter your UPI PIN, scan a QR code, or approve a payment request to receive money or a refund. Entering a UPI PIN only authorises money leaving your account.',
  },
  {
    id: 'account-suspension-kyc',
    title: 'Threatens account suspension, blocking, or urgent KYC expiry',
    category: 'Fake Banking & KYC',
    severity: 'high',
    weight: 32,
    patterns: [
      /\b(account|card|upi|wallet|sim|netbanking|net\s+banking|bank\s+a\/c|a\/c)\b[^.\n]{0,45}\b(block(?:ed)?|suspend(?:ed)?|deactivat(?:ed|ion)|freez(?:e|ed)|frozen|clos(?:ed|ure)|terminat(?:ed|ion)|disabled|hold)\b/i,
      /\b(kyc|re-?kyc|pan\s*(?:card)?|aadhaar)\b[^.\n]{0,40}\b(expir(?:ed|ing)|pending|update|suspend|block|incomplete|verify|mandatory)\b/i,
      /\b(update|complete|verify)\s+(your\s+)?(kyc|pan|e-?kyc)\b/i,
    ],
    explanation:
      'Fraudsters manufacture fear of sudden account blocking, SIM deactivation, or KYC expiry to push victims into clicking fake verification links without checking their official bank app.',
  },
  {
    id: 'urgency-pressure',
    title: 'Uses urgent, threatening, or countdown pressure language',
    category: 'Social Engineering',
    severity: 'medium',
    weight: 20,
    patterns: [
      /\b(urgent|immediately|right\s+now|act\s+now|final\s+warning|last\s+chance|final\s+notice|strict\s+action|legal\s+action|arrest\s+warrant|police\s+case|cyber\s+cell\s+notice)\b/i,
      /\bwithin\s+(?:\d+\s*(?:min|minute|minutes|hr|hrs|hour|hours)|24\s*hours|today|2\s*hours)\b/i,
      /\b(fail(?:ure)?\s+to\s+(?:verify|update|pay|respond)|avoid\s+(?:blocking|suspension|penalty|arrest))\b/i,
    ],
    explanation:
      'Artificial deadlines ("within 2 hours", "final warning", "legal action") are designed to trigger panic and stop you from verifying the claim calmly.',
  },
  {
    id: 'suspicious-or-external-link',
    title: 'Contains an external or shortened web link',
    category: 'Suspicious Link',
    severity: 'medium',
    weight: 22,
    patterns: [
      /\bhttps?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at|is\.gd|goo\.gl|ow\.ly|tiny\.cc)\/\S+/i,
      /\bhttps?:\/\/(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?\S*/i,
      /\bhttps?:\/\/[^\s]*(?:kyc|verify|update|login|secure|bank|refund|reward|claim|bonus|prize|support)[^\s]*\.(?:xyz|top|click|tk|ml|ga|cf|gq|info|vip|icu|work|online|site|club|live)\b[^\s]*/i,
      /\b(?:https?:\/\/|www\.)[^\s]{6,}/i,
    ],
    explanation:
      'Unsolicited messages urging you to tap an embedded or shortened link often redirect to phishing pages mimicking banks, couriers, or payment portals. Inspect links separately in the URL Checker before trusting them.',
  },
  {
    id: 'shortened-or-risky-link-boost',
    title: 'Uses a link shortener, raw IP address, or high-risk domain extension',
    category: 'Suspicious Link',
    severity: 'high',
    weight: 18,
    patterns: [
      /\b(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|shorturl\.at|is\.gd|tiny\.cc)\/\S+/i,
      /\bhttps?:\/\/(?:\d{1,3}\.){3}\d{1,3}(?::\d+)?\S*/i,
      /\b(?:https?:\/\/)?[a-z0-9.-]+\.(?:xyz|top|click|tk|ml|ga|cf|gq|vip|icu|buzz|work)\b/i,
    ],
    explanation:
      'Link shorteners hide the real destination website, and raw IP addresses or uncommon cheap domain extensions (.xyz, .top, .click, .tk) are frequently used in temporary phishing campaigns.',
  },
  {
    id: 'sensitive-credentials',
    title: 'Asks for sensitive banking, card, or identity credentials',
    category: 'Credential Harvesting',
    severity: 'high',
    weight: 34,
    patterns: [
      /\b(cvv|card\s+number|debit\s+card|credit\s+card|expiry\s+date|netbanking\s+password|login\s+password|transaction\s+password|customer\s+id\s+and\s+password)\b/i,
      /\b(share|send|submit|enter|confirm)\b[^.\n]{0,35}\b(aadhaar|pan\s+number|date\s+of\s+birth|password|pin|bank\s+details|account\s+number)\b/i,
      /\b(anydesk|teamviewer|quicksupport|rustdesk|screen\s*share|remote\s+access)\b/i,
    ],
    explanation:
      'Requests for card numbers, CVV, passwords, or installing remote-access apps (such as screen-sharing utilities) allow attackers to take direct control of banking accounts.',
  },
  {
    id: 'unrealistic-rewards-lottery',
    title: 'Promises unexpected prizes, lottery winnings, or guaranteed high returns',
    category: 'Lottery & Investment Scam',
    severity: 'high',
    weight: 28,
    patterns: [
      /\b(congratulations|you\s+have\s+won|lucky\s+winner|lucky\s+draw|lottery|jackpot|bumper\s+prize|mega\s+prize|kbc\s+winner)\b/i,
      /\b(guaranteed\s+(?:profit|return|returns|income)|double\s+your\s+money|daily\s+profit|risk[\s-]?free\s+investment|200%|300%|500%)\b/i,
      /\b(claim\s+your\s+(?:prize|reward|bonus|gift|cashback)|processing\s+fee\s+to\s+claim|tax\s+fee\s+to\s+release)\b/i,
    ],
    explanation:
      'Scammers lure victims with unexpected prizes, lotteries they never entered, or unrealistic daily trading profits—then ask for upfront "processing", "tax", or "activation" fees.',
  },
  {
    id: 'fake-job-task-offer',
    title: 'Shows hallmarks of a fake job or paid online-task recruitment scam',
    category: 'Fake Job Offers',
    severity: 'high',
    weight: 28,
    patterns: [
      /\b(work\s+from\s+home|part[\s-]?time\s+job|online\s+job|data\s+entry\s+job)\b[^.\n]{0,55}\b(earn\s*(?:₹|rs\.?|inr)?\s*\d|daily\s+income|per\s+day|whatsapp|telegram|no\s+experience)\b/i,
      /\b(like\s+youtube\s+videos|review\s+hotels|google\s+maps\s+reviews|rate\s+videos|prepaid\s+task|simple\s+tasks)\b[^.\n]{0,45}\b(earn|salary|income|rs\.?|₹|telegram|whatsapp|bonus)\b/i,
      /\b(registration\s+fee|security\s+deposit|training\s+fee|joining\s+fee|offer\s+letter\s+fee|laptop\s+deposit)\b/i,
      /\b(earn\s*(?:₹|rs\.?|inr)?\s*(?:\d{4,6})\s*(?:daily|per\s+day|weekly))\b/i,
    ],
    explanation:
      'Fraudulent recruiters commonly message on WhatsApp or Telegram offering high daily pay for liking videos or writing reviews, or demand an upfront registration/security fee for a job offer.',
  },
  {
    id: 'impersonation-authority',
    title: 'Impersonates an authority, bank official, courier, or relative in distress',
    category: 'Impersonation',
    severity: 'medium',
    weight: 22,
    patterns: [
      /\b(rbi|reserve\s+bank|income\s+tax\s+department|trai|customs\s+department|fedex|cbi|narcotics|cyber\s+police|digital\s+arrest)\b/i,
      /\b(electricity\s+bill|power\s+disconnect(?:ed|ion)|electricity\s+connection\s+will\s+be\s+cut)\b/i,
      /\b(parcel\s+(?:held|seized|stuck)|illegal\s+package|customs\s+clearance\s+fee)\b/i,
      /\b(this\s+is\s+my\s+new\s+number|lost\s+my\s+phone|stuck\s+in\s+hospital|need\s+money\s+urgently|transfer\s+immediately\s+will\s+return)\b/i,
    ],
    explanation:
      'Attackers frequently pose as government agencies (RBI, TRAI, Police, Customs), utility providers threatening disconnection, or friends/family messaging from an unknown number asking for urgent money transfers.',
  },
  {
    id: 'payment-instruction',
    title: 'Contains direct pressure to send money or pay an advance fee',
    category: 'Suspicious Payment Instruction',
    severity: 'medium',
    weight: 18,
    patterns: [
      /\b(pay|send|transfer|deposit)\b[^.\n]{0,35}\b(?:₹|rs\.?|inr)\s*\d[\d,]*/i,
      /\b(upi\s+id|gpay|google\s+pay|phonepe|paytm)\b[^.\n]{0,40}\b(send|transfer|pay|deposit)\b/i,
      /\b(advance\s+payment|booking\s+amount|release\s+fee|clearance\s+charge|refundable\s+deposit)\b/i,
    ],
    explanation:
      'Requests to transfer an advance fee, booking amount, or refundable deposit to an unverified UPI ID or account are a common pattern in shopping, rental, loan, and job scams.',
  },
  {
    id: 'fake-telecom-recharge',
    title: 'Unsolicited telecom recharge alert, free data lure, or SIM expiry warning',
    category: 'Telecom Phishing',
    severity: 'high',
    weight: 26,
    patterns: [
      /\b(free\s+\d+gb\s+data|claim\s+on\s+(?:airtel|jio|vi)|unlimited\s+calls\+\d+gb|airtel\s+thanks|vi[\s-]fastest\s+4g|kite\s+victers|xstream\s+fiber)\b/i,
      /\b(recharge\s+expir(?:ed|ing)|sim\s+(?:block|deactivat|suspend|5g\s+update)|data\s+quota\s+exhausted)\b/i,
    ],
    explanation:
      'Fake telecom alerts offering free data or warning of sudden SIM deactivation entice victims to click malicious shortened links or phishing portals.',
  },
  {
    id: 'instant-loan-credit-lure',
    title: 'Unsolicited instant loan approval or salary withdrawal offer',
    category: 'Predatory Loan / Finance Scam',
    severity: 'high',
    weight: 28,
    patterns: [
      /\b(home\s+loan\s+offer|emis\s+from\s+rs|instant\s+loan\s+approved|pre[\s-]?approved\s+loan|no\s+cibil|salary\s+withdrawals?\s+upto)\b/i,
      /\b(rates\s+start\s+as\s+low\s+as\s+\d|get\s+loan\s+upto\s+(?:rs|₹)\.?\s*\d|75%\s+off\s+on\s+salary)\b/i,
    ],
    explanation:
      'Unsolicited pre-approved loan or salary advance messages are standard lures for predatory lending apps and processing-fee advance-fee fraud.',
  },
  {
    id: 'rummy-gambling-wallet',
    title: 'Gambling app promotion or unverified wallet bonus claim',
    category: 'Gambling / Fake Wallet Lure',
    severity: 'medium',
    weight: 22,
    patterns: [
      /\b(play\s+rummy|rummy\s+bonus|added\s+to\s+your\s+wallet|bonus\s+in\s+your\s+wallet|win\s+real\s+cash\s+daily)\b/i,
    ],
    explanation:
      'Fraudulent apps advertise fake cash credits deposited into a "wallet" to bait users into paying deposits or downloading unverified APKs.',
  },
];

function formatSubtype(subtype: string): string {
  switch (subtype) {
    case 'telecom_fraud':
      return 'Telecom Phishing / Fake Recharge';
    case 'financial_loan':
      return 'Predatory Loan / Financial Lure';
    case 'lottery_reward':
      return 'Lottery / Prize / Wallet Scam';
    case 'fake_job':
      return 'Fake Job / Paid Task Scam';
    case 'banking_kyc':
      return 'Banking / KYC Account Suspension';
    case 'general_spam':
      return 'Unsolicited Spam / Bulk Promotion';
    default:
      return 'Spam Message';
  }
}

const SENSITIVE_DATA_PATTERNS: RegExp[] = [
  /\b(?:\d[ -]*?){16}\b/, // 16-digit card-like sequence
  /\bmy\s+(?:otp|upi\s*pin|pin|cvv|password)\s*(?:is|:|=)\s*\d{3,8}\b/i,
];

function extractMatchSnippet(text: string, regex: RegExp): string | undefined {
  const match = text.match(regex);
  if (!match || match.index === undefined) return undefined;
  const raw = match[0].trim().replace(/\s+/g, ' ');
  if (raw.length <= 72) return raw;
  return `${raw.slice(0, 69)}...`;
}

export function validateMessageInput(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return 'Please paste a message to analyse before running a check.';
  }
  if (trimmed.length < 8) {
    return 'The text is too short to evaluate reliably. Paste the full suspicious message for meaningful indicators.';
  }
  if (input.length > MAX_MESSAGE_LENGTH) {
    return `Message exceeds the ${MAX_MESSAGE_LENGTH.toLocaleString()} character limit. Please shorten the text and try again.`;
  }
  return null;
}

export function analyzeMessageLocally(rawInput: string): MessageAnalysisResult {
  const text = rawInput.trim();
  const indicators: WarningIndicator[] = [];
  let rawScore = 0;

  for (const rule of DETECTION_RULES) {
    for (const pattern of rule.patterns) {
      if (pattern.test(text)) {
        indicators.push({
          id: rule.id,
          title: rule.title,
          category: rule.category,
          severity: rule.severity,
          weight: rule.weight,
          explanation: rule.explanation,
          matchedText: extractMatchSnippet(text, pattern),
        });
        rawScore += rule.weight;
        break;
      }
    }
  }

  // Compound risk bonus: urgency + link or credential/OTP request dramatically elevates phishing risk
  const ids = new Set(indicators.map((i) => i.id));
  if (
    ids.has('urgency-pressure') &&
    (ids.has('suspicious-or-external-link') ||
      ids.has('account-suspension-kyc') ||
      ids.has('otp-request') ||
      ids.has('upi-pin-or-collect'))
  ) {
    rawScore += 10;
  }

  // ML Dataset Classifier Integration (Trained on 7,839 SMS & Mobile Threats)
  const mlPrediction = classifyMessageWithMl(text);

  if (mlPrediction.isSpam) {
    // Malicious/Spam message from trained dataset: risk weight scaled above 80 (e.g. 84-95)
    const mlWeight = Math.max(84, Math.min(95, Math.round(mlPrediction.confidencePercentage * 0.92)));
    indicators.push({
      id: 'ml-dataset-detection',
      title: `Dataset ML Model: Flagged as ${formatSubtype(mlPrediction.predictedSubtype)}`,
      category: 'Trained Dataset Detection (7,839 Messages)',
      severity: 'high',
      weight: mlWeight,
      matchedText: `${mlPrediction.confidencePercentage}% confidence · Category: ${formatSubtype(mlPrediction.predictedSubtype)}`,
      explanation: `Trained on the combined 7,839 SMS spam and mobile threats dataset, the model detected characteristic spam indicators (${mlPrediction.topFeatures.filter((f) => f.isRiskFactor).map((f) => f.label).slice(0, 3).join(', ')}).`,
    });
    rawScore += mlWeight;
  }

  let indicativeScore = Math.min(100, rawScore);
  if (mlPrediction.isSpam) {
    indicativeScore = Math.max(85, indicativeScore);
  }

  const hasHighSeverity = indicators.some((i) => i.severity === 'high');

  let riskLevel: RiskLevel = 'LOW';
  if (
    indicativeScore >= 50 ||
    (hasHighSeverity && indicators.length >= 2) ||
    (indicativeScore >= 40 && ids.has('upi-pin-or-collect')) ||
    ids.has('fake-job-task-offer') ||
    mlPrediction.isSpam
  ) {
    riskLevel = 'HIGH';
  } else if (indicativeScore >= 20 || hasHighSeverity) {
    riskLevel = 'MEDIUM';
  }

  // Ensure confirmed scams and dataset spam have risk score at 80 and above
  if (riskLevel === 'HIGH') {
    indicativeScore = Math.max(82, indicativeScore);
  }

  // Sort indicators: high -> medium -> low, then weight descending
  const severityOrder: Record<IndicatorSeverity, number> = { high: 0, medium: 1, low: 2 };
  indicators.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity] || b.weight - a.weight);

  const containsSensitivePatternWarning = SENSITIVE_DATA_PATTERNS.some((p) => p.test(text));

  let summary: string;
  let whySuspicious: string;
  let recommendedNextSteps: string[];

  if (riskLevel === 'HIGH') {
    summary =
      'Multiple strong cybercrime warning indicators were detected in this message. Treat it as potentially fraudulent until verified independently.';
    whySuspicious =
      'This text combines high-risk social engineering patterns—such as credential/OTP/UPI requests, account-blocking threats, fake financial incentives, or suspicious links—frequently observed in Indian digital fraud campaigns.';
    recommendedNextSteps = [
      'Do not click any links, scan QR codes, or download attachments from this message.',
      'Never reply with an OTP, UPI PIN, card CVV, password, or personal ID numbers.',
      'Verify any claimed bank, courier, or utility issue only by opening the official app directly or calling the official customer care number printed on your card or official website.',
      'Block and report the sender inside your SMS, WhatsApp, or email app.',
      'If you have already shared credentials or lost money, call 1930 immediately and open the Emergency Help Centre.',
    ];
  } else if (riskLevel === 'MEDIUM') {
    summary =
      'Some cautionary warning signs were detected. Pause and verify the sender through an independent official channel before taking any action.';
    whySuspicious =
      'While this message does not contain every hallmark of an overt scam, it includes pressure cues, an unverified external link, payment instructions, or an authority claim that scammers commonly exploit.';
    recommendedNextSteps = [
      'Check the sender phone number, SMS header, or full email address carefully for anomalies.',
      'If the message contains a link, inspect it in the CyberAware URL Checker without opening it directly.',
      'Confirm the request using a trusted contact method you already know (not a phone number listed inside the message itself).',
      'Do not pay any advance fee or share verification codes unless you initiated the action yourself.',
    ];
  } else {
    summary =
      'No common rule-based scam warning indicators were triggered in this text. However, automated rules cannot guarantee that a message is safe.';
    whySuspicious =
      'Sophisticated or personalised social-engineering messages (such as polite conversations that gradually build trust) may not contain obvious scam keywords. Always rely on context and independent verification.';
    recommendedNextSteps = [
      'Confirm you recognise the sender and were expecting this communication.',
      'Remain cautious if the conversation later moves toward urgent payments, links, or private codes.',
      'If a link is included, inspect its exact domain name before visiting.',
    ];
  }

  const safetyRecommendations = [
    'Remember: You never enter a UPI PIN or scan a QR code to receive money.',
    'Enable two-factor authentication (2FA) on email, social media, and banking accounts.',
    'Check official communications inside the verified app rather than tapping links inside SMS or WhatsApp messages.',
  ];

  return {
    riskLevel,
    indicativeScore,
    indicators,
    summary,
    whySuspicious,
    recommendedNextSteps,
    safetyRecommendations,
    containsSensitivePatternWarning,
    mlPrediction,
    engineMode: mlPrediction.isSpam ? 'ml-dataset-verified' : 'rule-based-local',
    backendNote: mlPrediction.isSpam
      ? 'Evaluated by CyberAware’s browser-side ML classifier trained on 7,839 SMS spam and mobile threat messages (SMS Spam Collection + India Mobile Fraud datasets).'
      : 'Evaluated by CyberAware’s dual-engine system: 7,839 sample ML classifier and explainable rule heuristics.',
    characterCount: text.length,
    analyzedAt: new Date().toISOString(),
  };
}
