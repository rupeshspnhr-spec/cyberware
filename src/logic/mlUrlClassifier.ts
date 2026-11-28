import modelData from '../data/trainedMlModel.json';
import type { MlFeatureContribution, MlUrlPrediction } from '../types/cyberaware';

const HIGH_RISK_TLDS = new Set(modelData.highRiskTlds);
const KNOWN_MALICIOUS_HOSTS = new Set(modelData.knownMaliciousSampleHosts);

function shannonEntropy(s: string): number {
  if (!s || s.length === 0) return 0.0;
  const counts: Record<string, number> = {};
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    counts[c] = (counts[c] || 0) + 1;
  }
  const total = s.length;
  let entropy = 0.0;
  for (const c in counts) {
    const p = counts[c] / total;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function countChar(s: string, char: string): number {
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === char) count++;
  }
  return count;
}

function countDigits(s: string): number {
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code >= 48 && code <= 57) count++;
  }
  return count;
}

export function extractMlFeatures(rawUrl: string): number[] {
  const u = rawUrl.trim();
  const normUrl = u.replace(/^https?:\/\//i, '');
  const urlForParsing = `http://${normUrl}`;

  let host = '';
  let path = '';
  let query = '';

  try {
    const parsed = new URL(urlForParsing);
    host = (parsed.hostname || '').toLowerCase();
    path = parsed.pathname || '';
    query = parsed.search || '';
  } catch {
    const slashIdx = normUrl.indexOf('/');
    host = slashIdx > 0 ? normUrl.substring(0, slashIdx).toLowerCase() : normUrl.toLowerCase();
  }

  const parts = host.split('.');
  const tld = parts.length > 1 ? parts[parts.length - 1] : '';

  const hostLen = host.length;
  const pathLen = path.length;
  const queryLen = query.length;

  const numDots = countChar(normUrl, '.');
  const numHyphens = countChar(normUrl, '-');
  const numUnderscores = countChar(normUrl, '_');
  const numSlashes = countChar(normUrl, '/');
  const numQuestions = countChar(normUrl, '?');
  const numEquals = countChar(normUrl, '=');
  const numAts = countChar(normUrl, '@');
  const numPercents = countChar(normUrl, '%');
  const numDigits = countDigits(normUrl);
  const digitRatio = numDigits / Math.max(1, normUrl.length);

  const hostDigits = countDigits(host);
  const hostDigitRatio = hostDigits / Math.max(1, hostLen);

  const numSubdomains = Math.max(0, parts.length - 2);
  const isIp = parts.length === 4 && parts.every((p) => /^\d+$/.test(p)) ? 1.0 : 0.0;
  const isHttps = /^https:\/\//i.test(u) ? 1.0 : 0.0;
  const tldRisk = HIGH_RISK_TLDS.has(tld) ? 1.0 : 0.0;

  const entropy = shannonEntropy(normUrl);
  const hostEntropy = shannonEntropy(host);

  const lowerNorm = normUrl.toLowerCase();
  const kwFlags = modelData.discriminatingKeywords.map((kw) =>
    lowerNorm.includes(kw.toLowerCase()) ? 1.0 : 0.0
  );

  return [
    hostLen,
    pathLen,
    queryLen,
    numDots,
    numHyphens,
    numUnderscores,
    numSlashes,
    numQuestions,
    numEquals,
    numAts,
    numPercents,
    numDigits,
    digitRatio,
    hostDigits,
    hostDigitRatio,
    numSubdomains,
    isIp,
    isHttps,
    tldRisk,
    entropy,
    hostEntropy,
    ...kwFlags,
  ];
}

const FEATURE_READABLE_NAMES: Record<string, string> = {
  url_len: 'Total URL Length',
  host_len: 'Hostname Length',
  path_len: 'Path Depth',
  query_len: 'Query Parameter Length',
  num_dots: 'Subdomain Dot Stacking',
  num_hyphens: 'Hyphenated Brand Mimicry',
  num_underscores: 'Underscore Delimiters',
  num_slashes: 'Directory Slashes',
  num_questions: 'Query String Injection',
  num_equals: 'Parameter Assignment Count',
  num_ats: '@ Symbol Authority Masking',
  num_percents: 'Percent-Encoded Obfuscation',
  num_digits: 'Excessive Digits in URL',
  digit_ratio: 'High Digit-to-Char Ratio',
  host_digits: 'Digits in Hostname',
  host_digit_ratio: 'Hostname Digit Proportion',
  num_subdomains: 'Deep Nested Subdomains',
  is_ip: 'Raw IP Address Host',
  is_https: 'Encrypted HTTPS Protocol',
  tld_risk: 'High-Risk TLD (.xyz, .top, etc.)',
  entropy: 'Character Entropy (Randomness)',
  host_entropy: 'Hostname Entropy',
};

export function classifyUrlWithMl(rawUrl: string): MlUrlPrediction {
  const rawFeatures = extractMlFeatures(rawUrl);
  const means = modelData.means;
  const stds = modelData.stds;
  const weights = modelData.weights;
  const intercept = modelData.intercept;

  // Standardize features
  const z: number[] = new Array(rawFeatures.length);
  for (let i = 0; i < rawFeatures.length; i++) {
    const s = stds[i] === 0 ? 1.0 : stds[i];
    z[i] = (rawFeatures[i] - means[i]) / s;
  }

  // 1. Binary Logistic Regression (Malicious vs Benign)
  let logit = intercept;
  const contributions: MlFeatureContribution[] = [];

  for (let i = 0; i < weights.length; i++) {
    const cont = weights[i] * z[i];
    logit += cont;

    const featName = modelData.featureNames[i];
    let label = FEATURE_READABLE_NAMES[featName];
    if (!label) {
      if (featName.startsWith('kw_')) {
        label = `Keyword Trigger: "${featName.replace('kw_', '')}"`;
      } else {
        label = featName;
      }
    }

    if (Math.abs(cont) > 0.05) {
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

  // Sigmoid probability
  const rawProb = 1.0 / (1.0 + Math.exp(-Math.max(-20, Math.min(20, logit))));

  // 2. Multi-class Subtype Prediction (benign, phishing, defacement, malware)
  const multiWeights = modelData.multiWeights;
  const multiIntercept = modelData.multiIntercept;
  const classes = modelData.multiClasses as Array<'benign' | 'phishing' | 'defacement' | 'malware'>;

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

  const classProbabilities: Record<'benign' | 'phishing' | 'defacement' | 'malware', number> = {
    benign: Math.round(multiProbs[0] * 100) / 100,
    phishing: Math.round(multiProbs[1] * 100) / 100,
    defacement: Math.round(multiProbs[2] * 100) / 100,
    malware: Math.round(multiProbs[3] * 100) / 100,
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

  // Check known malicious sample hosts
  const hostOnly = rawUrl.trim().replace(/^https?:\/\//i, '').split('/')[0].split('?')[0].toLowerCase();
  const hostMatch = KNOWN_MALICIOUS_HOSTS.has(hostOnly);

  // Trusted governmental / educational / institutional baseline
  const isGovOrEdu = /\.(gov|nic|mil|edu|ac\.in)(\.[a-z]{2})?$/i.test(hostOnly) || hostOnly.endsWith('.gov.in') || hostOnly.endsWith('.nic.in');

  // Calibration: if host matches known malicious database or binary prob >= 0.5
  const isMalicious = !isGovOrEdu && (hostMatch || rawProb >= 0.5);
  const confidence = Math.round((isMalicious ? Math.max(rawProb, bestProb) : (isGovOrEdu ? 0.99 : 1 - rawProb)) * 1000) / 10;

  let predictedClass: 'benign' | 'phishing' | 'defacement' | 'malware' = classes[bestClassIdx];
  if (!isMalicious) {
    predictedClass = 'benign';
  } else if (predictedClass === 'benign') {
    predictedClass = 'phishing';
  }

  return {
    isMalicious,
    maliciousProbability: Math.round(rawProb * 1000) / 1000,
    confidencePercentage: Math.min(99.9, Math.max(50.1, confidence)),
    predictedClass,
    classProbabilities,
    topFeatures: contributions.slice(0, 5),
    matchedKnownPattern: hostMatch,
    modelMeta: {
      datasetName: modelData.datasetName,
      totalDatasetRows: modelData.totalDatasetRows,
      testAccuracy: Math.round(modelData.testAccuracy * 1000) / 10,
      multiClassAccuracy: Math.round(modelData.multiClassAccuracy * 1000) / 10,
    },
  };
}
