import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeUrlLocally,
  MAX_URL_LENGTH,
  validateUrlInput,
} from './urlAnalyzer';

test('validateUrlInput blocks empty, whitespace, script schemes, and malformed URLs', () => {
  assert.ok(validateUrlInput(''));
  assert.ok(validateUrlInput('https://example.com with spaces'));
  assert.ok(validateUrlInput('javascript:alert(1)'));
  assert.ok(validateUrlInput('data:text/html,<h1>hi</h1>'));
  assert.ok(validateUrlInput('not-a-domain'));
  assert.ok(validateUrlInput('https://example.com/' + 'a'.repeat(MAX_URL_LENGTH)));
  assert.equal(validateUrlInput('https://cybercrime.gov.in/'), null);
  assert.equal(validateUrlInput('bit.ly/demo-link'), null);
});

test('flags misspelled bank impersonation + risky TLD + http as HIGH risk', () => {
  const result = analyzeUrlLocally('http://sbi-kyc-verify-account.xyz/update-pan/login');
  assert.equal(result.riskLevel, 'HIGH');
  assert.ok(result.indicativeScore >= 45);
  assert.ok(result.indicators.some((i) => i.id === 'brand-impersonation'));
  assert.ok(result.indicators.some((i) => i.id === 'high-risk-tld'));
  assert.ok(result.indicators.some((i) => i.id === 'insecure-http'));
});

test('flags raw IP address host with non-standard port as HIGH risk', () => {
  const result = analyzeUrlLocally('http://185.214.92.14:8080/netbanking/verify-kyc');
  assert.equal(result.riskLevel, 'HIGH');
  assert.equal(result.domainInfo.isIpAddress, true);
  assert.ok(result.indicators.some((i) => i.id === 'ip-address-host'));
  assert.ok(result.indicators.some((i) => i.id === 'unusual-port'));
});

test('flags URL shortener as at least MEDIUM risk', () => {
  const result = analyzeUrlLocally('https://bit.ly/claim-reward');
  assert.equal(result.domainInfo.isShortener, true);
  assert.ok(result.riskLevel === 'MEDIUM' || result.riskLevel === 'HIGH');
  assert.ok(result.indicators.some((i) => i.id === 'url-shortener'));
});

test('flags nested subdomains masking root domain and brand reference as HIGH risk', () => {
  const result = analyzeUrlLocally(
    'https://secure.login.hdfcbank.verify.customer-portal-help.top/auth'
  );
  assert.equal(result.riskLevel, 'HIGH');
  assert.equal(result.domainInfo.rootDomain, 'customer-portal-help.top');
  assert.ok(result.indicators.some((i) => i.id === 'excessive-subdomains'));
  assert.ok(result.indicators.some((i) => i.id === 'brand-impersonation'));
});

test('flags @ credential masking and punycode xn-- domains', () => {
  const atRes = analyzeUrlLocally('https://sbi.co.in@evil-login.xyz/kyc');
  assert.equal(atRes.riskLevel, 'HIGH');
  assert.ok(atRes.indicators.some((i) => i.id === 'at-symbol-obfuscation'));

  const punyRes = analyzeUrlLocally('https://xn--paytm-9ve.com/login');
  assert.ok(punyRes.indicators.some((i) => i.id === 'punycode-domain'));
});

test('evaluates official Indian reporting portal cybercrime.gov.in as LOW risk with limitations listed', () => {
  const result = analyzeUrlLocally('https://cybercrime.gov.in/');
  assert.equal(result.riskLevel, 'LOW');
  assert.equal(result.domainInfo.rootDomain, 'cybercrime.gov.in');
  assert.equal(result.domainInfo.tld, 'gov.in');
  assert.ok(result.limitations.length >= 3);
});

test('ML classifier trained on 651k dataset correctly detects malicious phish and defacement links with risk above 80', () => {
  const phishResult = analyzeUrlLocally('http://br-icloud.com.br/login/apple-id');
  assert.equal(phishResult.riskLevel, 'HIGH');
  assert.ok(phishResult.mlPrediction.isMalicious);
  assert.equal(phishResult.mlPrediction.predictedClass, 'phishing');
  assert.ok(phishResult.indicativeScore > 80, `Expected phish score > 80, got ${phishResult.indicativeScore}`);

  const defaceResult = analyzeUrlLocally('http://www.garage-pirenne.be/index.php?option=com_content&view=article&id=70');
  assert.equal(defaceResult.riskLevel, 'HIGH');
  assert.ok(defaceResult.mlPrediction.isMalicious);
  assert.equal(defaceResult.mlPrediction.predictedClass, 'defacement');
  assert.ok(defaceResult.indicativeScore > 80, `Expected deface score > 80, got ${defaceResult.indicativeScore}`);

  const benignResult = analyzeUrlLocally('https://cybercrime.gov.in/');
  assert.equal(benignResult.mlPrediction.isMalicious, false);
  assert.equal(benignResult.mlPrediction.predictedClass, 'benign');
  assert.ok(benignResult.indicativeScore < 20);
});
