import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeMessageLocally,
  MAX_MESSAGE_LENGTH,
  validateMessageInput,
} from './messageAnalyzer';

test('validateMessageInput rejects empty, short, and excessively long inputs', () => {
  assert.ok(validateMessageInput(''));
  assert.ok(validateMessageInput('   '));
  assert.ok(validateMessageInput('hello'));
  assert.ok(validateMessageInput('a'.repeat(MAX_MESSAGE_LENGTH + 1)));
  assert.equal(validateMessageInput('Please check your project schedule for Friday.'), null);
});

test('flags urgent bank KYC suspension + link + OTP as HIGH risk', () => {
  const result = analyzeMessageLocally(
    'URGENT: Dear Customer, your bank account and netbanking will be suspended within 2 hours because your PAN KYC has expired. Update immediately at http://bit.ly/bank-kyc-update-in and verify with your OTP to avoid permanent blocking.'
  );
  assert.equal(result.riskLevel, 'HIGH');
  assert.ok(result.indicativeScore >= 80 && result.indicativeScore <= 100);
  assert.ok(result.engineMode === 'ml-dataset-verified' || result.engineMode === 'rule-based-local');
  const ids = result.indicators.map((i) => i.id);
  assert.ok(ids.includes('otp-request'));
  assert.ok(ids.includes('account-suspension-kyc'));
  assert.ok(ids.includes('suspicious-or-external-link'));
  assert.ok(result.mlPrediction.isSpam);
});

test('flags UPI PIN / collect request refund trap as HIGH risk', () => {
  const result = analyzeMessageLocally(
    'Congratulations! Enter your UPI PIN after approving the collect request to receive your Rs. 3,000 cashback refund immediately.'
  );
  assert.equal(result.riskLevel, 'HIGH');
  assert.ok(result.indicativeScore >= 80);
  assert.ok(result.indicators.some((i) => i.id === 'upi-pin-or-collect'));
});

test('flags fake part-time job task scam with registration fee as HIGH risk', () => {
  const result = analyzeMessageLocally(
    'Work from home part-time job: earn Rs. 4000 daily by liking YouTube videos. Pay registration fee of Rs. 999 via UPI to start.'
  );
  assert.equal(result.riskLevel, 'HIGH');
  assert.ok(result.indicativeScore >= 80);
  assert.ok(result.indicators.some((i) => i.id === 'fake-job-task-offer'));
});

test('evaluates ordinary benign message as LOW risk with zero false positive rules', () => {
  const result = analyzeMessageLocally(
    'Hi Ananya, our DSCE seminar presentation is moved to Room 304 at 2:30 PM tomorrow.'
  );
  assert.equal(result.riskLevel, 'LOW');
  assert.equal(result.indicativeScore, 0);
  assert.equal(result.indicators.length, 0);
  assert.equal(result.mlPrediction.isSpam, false);
});

test('evaluates dataset ham samples from SMS & Indian datasets as LOW risk', () => {
  // Ham from Indian dataset
  const res1 = analyzeMessageLocally('I will try to manage took tablets');
  assert.equal(res1.riskLevel, 'LOW');
  assert.equal(res1.mlPrediction.isSpam, false);

  // Ham from classic SMS dataset
  const res2 = analyzeMessageLocally('Go until jurong point, crazy.. Available only in bugis n great world la e buffet... Cine there got amore wat...');
  assert.equal(res2.riskLevel, 'LOW');
  assert.equal(res2.mlPrediction.isSpam, false);
});

test('identifies dataset spam messages and guarantees risk score >= 80', () => {
  // 1. Classic SMS spam collection: competition & cash claim
  const spam1 = analyzeMessageLocally(
    "Free entry in 2 a wkly comp to win FA Cup final tkts 21st May 2005. Text FA to 87121 to receive entry question(std txt rate)T&C's apply 08452810075over18's"
  );
  assert.equal(spam1.riskLevel, 'HIGH');
  assert.ok(spam1.indicativeScore >= 80, `Expected score >= 80, got ${spam1.indicativeScore}`);
  assert.equal(spam1.mlPrediction.isSpam, true);
  assert.ok(spam1.indicators.some((i) => i.id === 'ml-dataset-detection'));

  // 2. Indian telecom lure: Free 2GB data on Airtel Thanks
  const spam2 = analyzeMessageLocally(
    'CONGRATULATIONS! FREE 2GB data is yours! Claim on Airtel Thanks App Now. Hurry i.airtel.in/e/csl_ml_2GB'
  );
  assert.equal(spam2.riskLevel, 'HIGH');
  assert.ok(spam2.indicativeScore >= 80, `Expected score >= 80, got ${spam2.indicativeScore}`);
  assert.equal(spam2.mlPrediction.isSpam, true);

  // 3. Indian loan lure: low rates Home Loan
  const spam3 = analyzeMessageLocally(
    'Hi, [1] new Home Loan offer for you | Rates start as low as 6.75% | EMIs from Rs. 649/lakh. Apply now bit.ly/3uU8D31'
  );
  assert.equal(spam3.riskLevel, 'HIGH');
  assert.ok(spam3.indicativeScore >= 80, `Expected score >= 80, got ${spam3.indicativeScore}`);
  assert.equal(spam3.mlPrediction.isSpam, true);

  // 4. Indian lottery / rummy wallet bonus
  const spam4 = analyzeMessageLocally(
    'Rs.56,600 Bonus Added to your Wallet! Play Rummy Win Real Cash Daily wa.me/919876543210'
  );
  assert.equal(spam4.riskLevel, 'HIGH');
  assert.ok(spam4.indicativeScore >= 80, `Expected score >= 80, got ${spam4.indicativeScore}`);
  assert.equal(spam4.mlPrediction.isSpam, true);
});

test('triggers sensitive data caution when user pastes explicit card or OTP values', () => {
  const result = analyzeMessageLocally(
    'Caller asked me to send details and I typed my otp is 482910 in the chat.'
  );
  assert.equal(result.containsSensitivePatternWarning, true);
});
