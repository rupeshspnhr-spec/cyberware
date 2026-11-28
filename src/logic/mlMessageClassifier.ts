import modelData from '../data/trainedMessageModel.json';
import type {
  MessageThreatSubtype,
  MlFeatureContribution,
  MlMessagePrediction,
} from '../types/cyberaware';

const FEATURE_READABLE_NAMES: Record<string, string> = {
  msg_len: 'Message Length',
  word_count: 'Word Density',
  num_digits: 'High Numerical / Digit Density',
  digit_ratio: 'Digit Proportion',
  num_caps: 'Excessive Capital Letters',
  caps_ratio: 'Capitalization Ratio',
  num_excl: 'Exclamation Urgency Marks',
  num_quest: 'Question Marks',
  num_curr: 'Currency Symbols (£, Rs, ₹, $)',
  has_url: 'Embedded Hyperlink or Domain',
  has_shortener: 'Obfuscated Link Shortener (bit.ly, wa.me)',
  has_phone: 'Callback Phone / Shortcode Pattern',
  urgency_score: 'Urgency & Immediate Action Language',
  financial_score: 'Unrealistic Financial / Cash Incentive',
  job_score: 'Part-Time / Work-From-Home Recruitment Pattern',
  security_score: 'Security Threat / KYC Blocking Alarm',
  telecom_score: 'Telecom / Data Pack / 4G Lure Pattern',
  payment_score: 'Payment / UPI / Processing Fee Directives',
  action_score: 'Direct Action Command (Click, Call, Txt, Tap)',
};

const URGENCY_KEYWORDS = [
  'urgent',
  'immediately',
  'hurry',
  'today',
  'expire',
  'expiring',
  'last chance',
  'final warning',
  'fast',
  'now',
  'valid till',
  'action required',
];

const FINANCIAL_KEYWORDS = [
  'free',
  'prize',
  'won',
  'win',
  'winner',
  'cash',
  'claim',
  'bonus',
  'lottery',
  'lakh',
  'crore',
  'reward',
  'gift',
  'cashback',
  'salary',
  'rummy',
  'loan',
  'pre-approved',
  'emi',
  'credited',
  'refund',
  'investment',
  'double your money',
  'bumper',
];

const JOB_KEYWORDS = [
  'part-time',
  'part time',
  'work from home',
  'online job',
  'daily income',
  'per day',
  'earn rs',
  'earn ₹',
  'earn money',
  'youtube video',
  'review hotel',
  'registration fee',
  'online task',
  'simple task',
];

const SECURITY_KEYWORDS = [
  'kyc',
  'otp',
  'pan',
  'aadhaar',
  'blocked',
  'suspended',
  'deactivated',
  'electricity',
  'disconnect',
  'cert-in',
  'police',
  'arrest',
  'illegal',
  'csk.gov.in',
  'verification',
  'verify',
  'update your',
];

const TELECOM_KEYWORDS = [
  'airtel',
  'jio',
  'vi',
  'recharge',
  'data pack',
  '4g',
  '5g',
  'unlimited calls',
  'caller tune',
  'xstream',
  'fiber',
  'gb data',
];

const PAYMENT_KEYWORDS = [
  'upi pin',
  'collect request',
  'mpin',
  'scan qr',
  'advance payment',
  'processing fee',
  'refundable deposit',
];

const ACTION_KEYWORDS = [
  'call',
  'txt',
  'text',
  'reply',
  'click',
  'tap',
  'download',
  'install',
  'open',
  'apply',
  'register',
  'visit',
  'contact',
];

export function extractMessageFeatures(text: string): number[] {
  const t = text;
  const lower = t.toLowerCase();
  const msgLen = t.length;
  const words = t.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  let numDigits = 0;
  let numCaps = 0;
  let alphaCount = 0;
  let numExcl = 0;
  let numQuest = 0;

  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    const code = t.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      numDigits++;
    } else if (code >= 65 && code <= 90) {
      numCaps++;
      alphaCount++;
    } else if (code >= 97 && code <= 122) {
      alphaCount++;
    } else if (c === '!') {
      numExcl++;
    } else if (c === '?') {
      numQuest++;
    }
  }

  const digitRatio = numDigits / Math.max(1, msgLen);
  const capsRatio = numCaps / Math.max(1, alphaCount);

  // Currency matches (₹, rs, inr, £, $, €)
  const currMatches = lower.match(/(?:₹|rs\.?|inr|£|\$|€)/g);
  const numCurr = currMatches ? currMatches.length : 0;

  const hasUrl = /(?:https?:\/\/|www\.|bit\.ly|tinyurl|t\.co|cutt\.ly|is\.gd|wa\.me|i\.airtel\.in)/i.test(lower)
    ? 1.0
    : 0.0;
  const hasShortener = /(?:bit\.ly|tinyurl|t\.co|cutt\.ly|is\.gd|wa\.me|oi1\.in|sr3\.in)/i.test(lower)
    ? 1.0
    : 0.0;
  const hasPhone = /(?:\b(?:\+?91[\-\s]?)?[6-9]\d{9}\b|\b\d{5,6}\b|\b0800\d+|\b090\d+)/i.test(lower)
    ? 1.0
    : 0.0;

  let urgencyScore = 0;
  for (const kw of URGENCY_KEYWORDS) {
    if (lower.includes(kw)) urgencyScore++;
  }

  let financialScore = 0;
  for (const kw of FINANCIAL_KEYWORDS) {
    if (lower.includes(kw)) financialScore++;
  }

  let jobScore = 0;
  for (const kw of JOB_KEYWORDS) {
    if (lower.includes(kw)) jobScore++;
  }

  let securityScore = 0;
  for (const kw of SECURITY_KEYWORDS) {
    if (lower.includes(kw)) securityScore++;
  }

  let telecomScore = 0;
  for (const kw of TELECOM_KEYWORDS) {
    if (lower.includes(kw)) telecomScore++;
  }

  let paymentScore = 0;
  for (const kw of PAYMENT_KEYWORDS) {
    if (lower.includes(kw)) paymentScore++;
  }

  let actionScore = 0;
  for (const kw of ACTION_KEYWORDS) {
    if (lower.includes(kw)) actionScore++;
  }

  const lexical = [
    msgLen,
    wordCount,
    numDigits,
    digitRatio,
    numCaps,
    capsRatio,
    numExcl,
    numQuest,
    numCurr,
    hasUrl,
    hasShortener,
    hasPhone,
    urgencyScore,
    financialScore,
    jobScore,
    securityScore,
    telecomScore,
    paymentScore,
    actionScore,
  ];

  const wordTokens = new Set(lower.match(/[a-z0-9]+/g) || []);
  const vocabFlags = modelData.vocab.map((w: string) => {
    if (w.includes(' ')) {
      return lower.includes(w) ? 1.0 : 0.0;
    }
    return wordTokens.has(w) ? 1.0 : 0.0;
  });

  return [...lexical, ...vocabFlags];
}

export function classifyMessageWithMl(rawText: string): MlMessagePrediction {
  const rawFeatures = extractMessageFeatures(rawText);
  const means = modelData.means;
  const stds = modelData.stds;
  const weights = modelData.binaryWeights;
  const intercept = modelData.binaryIntercept;

  // Standardize features
  const z: number[] = new Array(rawFeatures.length);
  for (let i = 0; i < rawFeatures.length; i++) {
    const s = stds[i] === 0 ? 1.0 : stds[i];
    z[i] = (rawFeatures[i] - means[i]) / s;
  }

  // 1. Binary Logistic Regression (Spam vs Ham)
  let logit = intercept;
  const contributions: MlFeatureContribution[] = [];

  for (let i = 0; i < weights.length; i++) {
    const cont = weights[i] * z[i];
    logit += cont;

    const featName = modelData.featureNames[i];
    let label = FEATURE_READABLE_NAMES[featName];
    if (!label) {
      if (featName.startsWith('kw_')) {
        label = `Keyword Trigger: "${featName.replace('kw_', '').replace(/_/g, ' ')}"`;
      } else {
        label = featName;
      }
    }

    if (Math.abs(cont) > 0.08) {
      contributions.push({
        feature: featName,
        weight: cont,
        label,
        isRiskFactor: cont > 0,
      });
    }
  }

  // Sort top contributions by absolute magnitude
  contributions.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));

  // Sigmoid probability: P(Spam)
  const boundedLogit = Math.max(-20, Math.min(20, logit));
  const rawProb = 1.0 / (1.0 + Math.exp(-boundedLogit));

  // 2. Multi-class Subtype Prediction
  const multiWeights = modelData.multiWeights;
  const multiIntercept = modelData.multiIntercept;
  const classes = modelData.multiClasses as MessageThreatSubtype[];

  const multiLogits: number[] = [];
  for (let c = 0; c < classes.length; c++) {
    let mLogit = multiIntercept[c];
    const wRow = multiWeights[c];
    for (let i = 0; i < z.length; i++) {
      mLogit += wRow[i] * z[i];
    }
    multiLogits.push(mLogit);
  }

  // Softmax
  const maxLogit = Math.max(...multiLogits);
  const expLogits = multiLogits.map((l) => Math.exp(l - maxLogit));
  const sumExp = expLogits.reduce((acc, val) => acc + val, 0);
  const multiProbs = expLogits.map((e) => e / (sumExp || 1.0));

  const subtypeProbabilities: Record<MessageThreatSubtype, number> = {
    benign: Math.round(multiProbs[0] * 100) / 100,
    telecom_fraud: Math.round(multiProbs[1] * 100) / 100,
    financial_loan: Math.round(multiProbs[2] * 100) / 100,
    lottery_reward: Math.round(multiProbs[3] * 100) / 100,
    fake_job: Math.round(multiProbs[4] * 100) / 100,
    banking_kyc: Math.round(multiProbs[5] * 100) / 100,
    general_spam: Math.round(multiProbs[6] * 100) / 100,
  };

  // Determine predicted subtype
  let bestClassIdx = 0;
  let bestProb = multiProbs[0];
  for (let i = 1; i < multiProbs.length; i++) {
    if (multiProbs[i] > bestProb) {
      bestProb = multiProbs[i];
      bestClassIdx = i;
    }
  }

  // Decision boundary: probability >= 0.45 or strong non-benign subtype probability
  const isSpam = rawProb >= 0.45 || (bestClassIdx > 0 && bestProb >= 0.5);
  const confidence = Math.round((isSpam ? Math.max(rawProb, bestProb) : 1 - rawProb) * 1000) / 10;

  let predictedSubtype: MessageThreatSubtype = classes[bestClassIdx];
  if (!isSpam) {
    predictedSubtype = 'benign';
  } else if (predictedSubtype === 'benign') {
    predictedSubtype = 'general_spam';
  }

  return {
    isSpam,
    spamProbability: Math.round(rawProb * 1000) / 1000,
    confidencePercentage: Math.min(99.9, Math.max(50.1, confidence)),
    predictedSubtype,
    subtypeProbabilities,
    topFeatures: contributions.slice(0, 6),
    matchedKnownPattern: isSpam,
    modelMeta: {
      datasetName: modelData.datasetName,
      totalDatasetRows: modelData.totalDatasetRows,
      testAccuracy: Math.round(modelData.testAccuracy * 1000) / 10,
      multiClassAccuracy: Math.round(modelData.multiClassAccuracy * 1000) / 10,
    },
  };
}
