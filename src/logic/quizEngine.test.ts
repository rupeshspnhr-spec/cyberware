import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { evaluateQuizResults, selectQuizQuestions } from './quizEngine';

test('quiz question bank has at least 20 well-formed questions across both difficulty levels', () => {
  assert.ok(QUIZ_QUESTIONS.length >= 20, `Expected >= 20 questions, got ${QUIZ_QUESTIONS.length}`);
  const beginnerCount = QUIZ_QUESTIONS.filter((q) => q.difficulty === 'beginner').length;
  const intermediateCount = QUIZ_QUESTIONS.filter((q) => q.difficulty === 'intermediate').length;
  assert.ok(beginnerCount >= 8);
  assert.ok(intermediateCount >= 8);

  const ids = new Set<string>();
  for (const q of QUIZ_QUESTIONS) {
    assert.ok(!ids.has(q.id), `Duplicate question id: ${q.id}`);
    ids.add(q.id);
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.ok(q.explanation.length > 20);
  }
});

test('selectQuizQuestions filters by difficulty and returns unique questions', () => {
  const beginnerSet = selectQuizQuestions(QUIZ_QUESTIONS, 8, 'beginner');
  assert.equal(beginnerSet.length, 8);
  assert.ok(beginnerSet.every((q) => q.difficulty === 'beginner'));
  assert.equal(new Set(beginnerSet.map((q) => q.id)).size, 8);

  const mixedSet = selectQuizQuestions(QUIZ_QUESTIONS, 10, 'all');
  assert.equal(mixedSet.length, 10);
  assert.equal(new Set(mixedSet.map((q) => q.id)).size, 10);
});

test('evaluateQuizResults computes exact percentage, readiness, and topic breakdown', () => {
  const summary = evaluateQuizResults([
    { questionId: '1', selectedIndex: 1, isCorrect: true, topic: 'OTP Scams', relatedThreatId: 'otp-theft' },
    { questionId: '2', selectedIndex: 0, isCorrect: false, topic: 'UPI Fraud', relatedThreatId: 'upi-payment-fraud' },
    { questionId: '3', selectedIndex: 2, isCorrect: true, topic: 'UPI Fraud', relatedThreatId: 'upi-payment-fraud' },
    { questionId: '4', selectedIndex: 1, isCorrect: true, topic: 'Phishing Links', relatedThreatId: 'phishing-attacks' },
  ]);

  assert.equal(summary.correctCount, 3);
  assert.equal(summary.totalCount, 4);
  assert.equal(summary.percentage, 75);
  assert.equal(summary.readinessLabel, 'Developing Awareness');
  const upiTopic = summary.topicBreakdown.find((t) => t.topic === 'UPI Fraud');
  assert.ok(upiTopic);
  assert.equal(upiTopic.correct, 1);
  assert.equal(upiTopic.total, 2);
  assert.equal(upiTopic.percentage, 50);
});
