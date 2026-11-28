import type {
  QuizAnswerRecord,
  QuizDifficulty,
  QuizQuestion,
} from '../types/cyberaware';

export type QuizDifficultyFilter = 'all' | QuizDifficulty;

export interface TopicAccuracy {
  topic: string;
  relatedThreatId: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface QuizSummary {
  correctCount: number;
  totalCount: number;
  percentage: number;
  readinessLabel: string;
  readinessGuidance: string;
  topicBreakdown: TopicAccuracy[];
}

export function selectQuizQuestions(
  bank: QuizQuestion[],
  count: number,
  difficulty: QuizDifficultyFilter = 'all',
  rng: () => number = Math.random
): QuizQuestion[] {
  const pool =
    difficulty === 'all'
      ? [...bank]
      : bank.filter((q) => q.difficulty === difficulty);

  // Fisher-Yates shuffle for unbiased random selection
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, Math.min(count, pool.length));
}

export function evaluateQuizResults(
  records: QuizAnswerRecord[]
): QuizSummary {
  const totalCount = records.length;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const percentage =
    totalCount === 0 ? 0 : Math.round((correctCount / totalCount) * 100);

  const topicMap = new Map<
    string,
    { correct: number; total: number; relatedThreatId: string }
  >();

  for (const record of records) {
    const existing = topicMap.get(record.topic) ?? {
      correct: 0,
      total: 0,
      relatedThreatId: record.relatedThreatId,
    };
    existing.total += 1;
    if (record.isCorrect) existing.correct += 1;
    topicMap.set(record.topic, existing);
  }

  const topicBreakdown: TopicAccuracy[] = Array.from(topicMap.entries())
    .map(([topic, stats]) => ({
      topic,
      relatedThreatId: stats.relatedThreatId,
      correct: stats.correct,
      total: stats.total,
      percentage: Math.round((stats.correct / stats.total) * 100),
    }))
    .sort((a, b) => a.percentage - b.percentage || a.topic.localeCompare(b.topic));

  let readinessLabel: string;
  let readinessGuidance: string;

  if (percentage >= 85) {
    readinessLabel = 'Strong Awareness';
    readinessGuidance =
      'You consistently spotted social-engineering tactics and safe verification steps. Stay alert as scam scripts evolve, and share these habits with family members.';
  } else if (percentage >= 60) {
    readinessLabel = 'Developing Awareness';
    readinessGuidance =
      'You recognise several key warning signs, though a few nuanced scenarios tripped you up. Review the missed topics in the Threat Library below to tighten your instincts.';
  } else {
    readinessLabel = 'Foundational Review Recommended';
    readinessGuidance =
      'Several high-risk scam patterns were missed in this attempt. Spend a few minutes reading the Cyber Threat Library—especially OTP, UPI, and phishing guides—then retake the quiz.';
  }

  return {
    correctCount,
    totalCount,
    percentage,
    readinessLabel,
    readinessGuidance,
    topicBreakdown,
  };
}
