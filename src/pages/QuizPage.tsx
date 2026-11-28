import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import {
  evaluateQuizResults,
  selectQuizQuestions,
  type QuizDifficultyFilter,
} from '../logic/quizEngine';
import type {
  LearningProgress,
  QuizAnswerRecord,
  QuizQuestion,
} from '../types/cyberaware';

interface QuizPageProps {
  progress: LearningProgress;
  onCompleteQuiz: (correct: number, total: number) => void;
  onOpenThreat: (threatId: string) => void;
  onNotify: (message: string, tone?: 'success' | 'info') => void;
}

type QuizPhase = 'setup' | 'active' | 'results';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizPage({
  progress,
  onCompleteQuiz,
  onOpenThreat,
  onNotify,
}: QuizPageProps) {
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [difficulty, setDifficulty] = useState<QuizDifficultyFilter>('all');
  const [questionCount, setQuestionCount] = useState<number>(10);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [records, setRecords] = useState<QuizAnswerRecord[]>([]);

  const availablePoolCount =
    difficulty === 'all'
      ? QUIZ_QUESTIONS.length
      : QUIZ_QUESTIONS.filter((q) => q.difficulty === difficulty).length;

  const effectiveCount = Math.min(questionCount, availablePoolCount);

  const startQuiz = (
    diff: QuizDifficultyFilter = difficulty,
    count: number = questionCount
  ) => {
    const selected = selectQuizQuestions(QUIZ_QUESTIONS, count, diff);
    setQuestions(selected);
    setCurrentIndex(0);
    setSelectedOption(null);
    setSubmitted(false);
    setRecords([]);
    setPhase('active');
  };

  const currentQuestion = questions[currentIndex];
  const runningCorrect = records.filter((r) => r.isCorrect).length;

  const handleSubmitAnswer = () => {
    if (selectedOption === null || !currentQuestion || submitted) return;
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    const newRecord: QuizAnswerRecord = {
      questionId: currentQuestion.id,
      selectedIndex: selectedOption,
      isCorrect,
      topic: currentQuestion.topic,
      relatedThreatId: currentQuestion.relatedThreatId,
    };
    setRecords((prev) => [...prev, newRecord]);
    setSubmitted(true);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setSubmitted(false);
    } else {
      const totalCorrect = records.filter((r) => r.isCorrect).length;
      onCompleteQuiz(totalCorrect, questions.length);
      onNotify(
        `Quiz completed: ${totalCorrect} of ${questions.length} correct.`,
        'success'
      );
      setPhase('results');
    }
  };

  const summary = phase === 'results' ? evaluateQuizResults(records) : null;

  return (
    <div className="mx-auto max-w-[980px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <div className="border-b border-[#212B38] pb-6">
        <p className="text-xs font-medium text-emerald-400">
          Interactive Practice
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#EEF2F6] sm:text-4xl">
          Cyber Safety Scenario Quiz
        </h1>
        <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-[#9AA7B8]">
          Practise making safe decisions on realistic Indian cybercrime scenarios—from
          OTP calls and UPI collect requests to phishing URLs and fake job offers.
        </p>
      </div>

      {/* PHASE 1: SETUP */}
      {phase === 'setup' && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-[#EEF2F6]">
              Configure Your Quiz Session
            </h2>
            <p className="mt-1.5 text-sm text-[#9AA7B8]">
              Questions are randomly drawn from a curated bank of{' '}
              <span className="font-mono font-semibold text-[#EEF2F6]">
                {QUIZ_QUESTIONS.length}
              </span>{' '}
              practical scenarios covering 8 cyber safety topics.
            </p>

            {/* Difficulty selector */}
            <div className="mt-6">
              <p className="text-xs font-semibold text-[#CBD5E1]">
                Difficulty Level
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'all', label: 'All Levels', sub: '24 pool' },
                    { id: 'beginner', label: 'Beginner', sub: '12 pool' },
                    { id: 'intermediate', label: 'Intermediate', sub: '12 pool' },
                  ] as const
                ).map((item) => {
                  const active = difficulty === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDifficulty(item.id)}
                      className={`rounded-md border px-3 py-3 text-left transition-colors ${
                        active
                          ? 'border-emerald-500/60 bg-emerald-500/10 text-[#EEF2F6]'
                          : 'border-[#212B38] bg-[#0B0F14] text-[#9AA7B8] hover:border-[#2F3D4F]'
                      }`}
                    >
                      <p className="text-sm font-semibold">{item.label}</p>
                      <p className="mt-0.5 text-xs text-[#6C7A8D]">{item.sub}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Count */}
            <div className="mt-6">
              <p className="text-xs font-semibold text-[#CBD5E1]">
                Number of Questions
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[8, 10, 12].map((count) => {
                  const active = questionCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setQuestionCount(count)}
                      className={`min-w-[96px] rounded-md border px-4 py-2 text-sm font-semibold tabular-nums transition-colors ${
                        active
                          ? 'border-emerald-500/60 bg-emerald-500/10 text-[#EEF2F6]'
                          : 'border-[#212B38] bg-[#0B0F14] text-[#9AA7B8] hover:border-[#2F3D4F]'
                      }`}
                    >
                      {count} Questions
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 border-t border-[#212B38] pt-6">
              <button
                type="button"
                onClick={() => startQuiz(difficulty, effectiveCount)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-[#06110D] transition-colors hover:bg-emerald-400"
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>Start {effectiveCount}-Question Quiz</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Info Rail */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-6">
              <h3 className="text-sm font-semibold text-[#EEF2F6]">
                Your Local Quiz Record
              </h3>
              <dl className="mt-4 divide-y divide-[#1C2430] text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#8B98AA]">Completed Attempts</dt>
                  <dd className="font-mono font-semibold text-[#EEF2F6] tabular-nums">
                    {progress.quizAttempts}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#8B98AA]">Best Score</dt>
                  <dd className="font-mono font-semibold text-emerald-400 tabular-nums">
                    {progress.bestQuizPercentage !== null
                      ? `${progress.bestQuizPercentage}%`
                      : 'No attempts yet'}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-[#8B98AA]">Most Recent Result</dt>
                  <dd className="font-mono font-semibold text-[#EEF2F6] tabular-nums">
                    {progress.lastQuizScore
                      ? `${progress.lastQuizScore.correct} / ${progress.lastQuizScore.total}`
                      : '—'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-6">
              <h3 className="text-sm font-semibold text-[#EEF2F6]">
                Topics Covered
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-[#9AA7B8]">
                {[
                  'OTP Scams',
                  'UPI Fraud',
                  'Phishing Links',
                  'Fake Job Offers',
                  'Social Engineering',
                  'Banking Fraud',
                  'Password Security',
                  'Social Impersonation',
                ].map((topic) => (
                  <li key={topic}>• {topic}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 2: ACTIVE QUESTION */}
      {phase === 'active' && currentQuestion && (
        <div className="mt-8 rounded-lg border border-[#212B38] bg-[#10151C] p-6 sm:p-8">
          {/* Progress header */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9AA7B8]">
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[#EEF2F6] tabular-nums">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.topic}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{currentQuestion.difficulty}</span>
            </div>
            <div className="font-mono tabular-nums">
              Score:{' '}
              <span className="font-semibold text-emerald-400">
                {runningCorrect}
              </span>{' '}
              / {records.length}
            </div>
          </div>

          {/* Progress Bar */}
          <div
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#1C2430]"
            role="progressbar"
            aria-valuenow={currentIndex + (submitted ? 1 : 0)}
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-label="Quiz progress"
          >
            <div
              className="h-full bg-emerald-500 transition-all duration-200"
              style={{
                width: `${
                  ((currentIndex + (submitted ? 1 : 0)) / questions.length) * 100
                }%`,
              }}
            />
          </div>

          {/* Scenario prompt */}
          <h2 className="mt-6 font-display text-lg font-semibold leading-relaxed text-[#EEF2F6] sm:text-xl">
            {currentQuestion.scenario}
          </h2>

          {/* Four Answer Options */}
          <div
            className="mt-6 space-y-3"
            role="radiogroup"
            aria-label="Answer options"
          >
            {currentQuestion.options.map((optionText, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === currentQuestion.correctIndex;

              let optionStyle =
                'border-[#212B38] bg-[#0B0F14] text-[#D8E1EC] hover:border-[#36475E]';
              if (!submitted && isSelected) {
                optionStyle =
                  'border-cyan-400/70 bg-cyan-500/[0.08] text-[#EEF2F6]';
              } else if (submitted && isCorrectOption) {
                optionStyle =
                  'border-emerald-500/60 bg-emerald-500/[0.1] text-[#EEF2F6]';
              } else if (submitted && isSelected && !isCorrectOption) {
                optionStyle =
                  'border-red-500/60 bg-red-500/[0.1] text-[#EEF2F6]';
              } else if (submitted) {
                optionStyle =
                  'border-[#1B2330] bg-[#0B0F14]/60 text-[#7A889B]';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={submitted}
                  onClick={() => setSelectedOption(idx)}
                  className={`flex min-h-[52px] w-full items-start gap-3.5 rounded-md border p-4 text-left text-sm leading-relaxed transition-colors ${optionStyle}`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold ${
                      submitted && isCorrectOption
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                        : submitted && isSelected && !isCorrectOption
                        ? 'border-red-400 bg-red-500/20 text-red-300'
                        : isSelected
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-[#2F3D4F] text-[#8B98AA]'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="flex-1">{optionText}</span>
                  {submitted && isCorrectOption && (
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                      aria-label="Correct option"
                    />
                  )}
                  {submitted && isSelected && !isCorrectOption && (
                    <XCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-red-400"
                      aria-label="Incorrect selection"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Immediate Feedback Panel */}
          {submitted && (
            <div
              aria-live="polite"
              data-testid="quiz-feedback"
              className={`mt-6 rounded-md border p-4 sm:p-5 ${
                selectedOption === currentQuestion.correctIndex
                  ? 'border-emerald-500/40 bg-emerald-500/[0.07]'
                  : 'border-amber-500/40 bg-amber-500/[0.07]'
              }`}
            >
              <div className="flex items-center gap-2">
                {selectedOption === currentQuestion.correctIndex ? (
                  <>
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-bold text-emerald-300">
                      Correct Response
                    </p>
                  </>
                ) : (
                  <>
                    <XCircle
                      className="h-5 w-5 shrink-0 text-amber-400"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-bold text-amber-300">
                      Not Quite — Correct Option is{' '}
                      {OPTION_LETTERS[currentQuestion.correctIndex]}
                    </p>
                  </>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#D8E1EC]">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Action Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#212B38] pt-5">
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="text-xs font-medium text-[#8B98AA] transition-colors hover:text-[#EEF2F6]"
            >
              Exit quiz
            </button>

            {!submitted ? (
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06110D] transition-colors hover:bg-emerald-400 disabled:opacity-45"
              >
                <span>Submit Answer</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06110D] transition-colors hover:bg-emerald-400"
              >
                <span>
                  {currentIndex + 1 < questions.length
                    ? 'Next Question'
                    : 'View Final Results'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* PHASE 3: FINAL RESULTS */}
      {phase === 'results' && summary && (
        <div className="mt-8 space-y-6" data-testid="quiz-results">
          <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-emerald-400">
                  Quiz Summary
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#EEF2F6] sm:text-3xl">
                  {summary.readinessLabel}
                </h2>
                <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[#9AA7B8]">
                  {summary.readinessGuidance}
                </p>
              </div>

              <div className="rounded-md border border-[#212B38] bg-[#0B0F14] px-5 py-4 text-center">
                <p className="text-xs text-[#8B98AA]">Final Score</p>
                <p className="mt-1 font-mono text-3xl font-bold text-emerald-400 tabular-nums">
                  {summary.correctCount} / {summary.totalCount}
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#CBD5E1] tabular-nums">
                  {summary.percentage}% accuracy
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#212B38] pt-6">
              <button
                type="button"
                onClick={() => startQuiz(difficulty, effectiveCount)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06110D] transition-colors hover:bg-emerald-400"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Retake Quiz (New Random Set)</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#2F3D4F] bg-[#161D26] px-4 py-2.5 text-sm font-medium text-[#EEF2F6] transition-colors hover:border-[#42556E]"
              >
                <span>Change Difficulty</span>
              </button>
            </div>
          </div>

          {/* Topic Breakdown */}
          <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-6">
            <h3 className="font-display text-base font-bold text-[#EEF2F6]">
              Performance by Topic
            </h3>
            <p className="mt-1 text-xs text-[#8B98AA]">
              Topics needing attention are listed first—open any linked guide in
              the Threat Library to reinforce your awareness.
            </p>
            <div className="mt-4 divide-y divide-[#1C2430]">
              {summary.topicBreakdown.map((t) => (
                <div
                  key={t.topic}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#EEF2F6]">{t.topic}</p>
                    <p className="font-mono text-xs text-[#8B98AA] tabular-nums">
                      {t.correct} / {t.total} correct ({t.percentage}%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenThreat(t.relatedThreatId)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 transition-colors hover:text-cyan-300"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Review guide</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Question-by-Question Review */}
          <div className="rounded-lg border border-[#212B38] bg-[#10151C] p-6">
            <h3 className="font-display text-base font-bold text-[#EEF2F6]">
              Answer Review
            </h3>
            <div className="mt-4 divide-y divide-[#1C2430]">
              {questions.map((q, idx) => {
                const rec = records[idx];
                if (!rec) return null;
                return (
                  <div key={q.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-[#EEF2F6]">
                        {idx + 1}. {q.scenario}
                      </p>
                      <span
                        className={`shrink-0 font-mono text-xs font-semibold ${
                          rec.isCorrect ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {rec.isCorrect ? 'Correct' : 'Missed'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#9AA7B8]">
                      Safe answer:{' '}
                      <span className="text-[#EEF2F6]">
                        {q.options[q.correctIndex]}
                      </span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#8B98AA]">
                      {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
