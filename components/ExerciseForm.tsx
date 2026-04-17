'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type ExerciseProps = {
  exercise: {
    id: string;
    type: string;
    prompt: string;
    data: any;
    points: number;
  };
};

export default function ExerciseForm({ exercise }: ExerciseProps) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'completed'>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [answer, setAnswer] = useState<any>(() => {
    switch (exercise.type) {
      case 'MULTIPLE_CHOICE':
        return { choice: 0 };
      case 'FREE_TEXT':
        return { text: '' };
      case 'MATCHING':
        return {
          matches: Object.fromEntries(
            exercise.data.pairs.map((pair: any) => [pair.left, ''])
          ),
        };
      case 'CONJUGATION':
        return { values: Array(exercise.data.answers.length).fill('') };
      case 'READING':
        return {
          responses: Object.fromEntries(
            exercise.data.questions.map((_: any, index: number) => [index, ''])
          ),
        };
      default:
        return {};
    }
  });
  const router = useRouter();

  const labelMap: Record<string, string> = {
    MULTIPLE_CHOICE: 'Multiple choice',
    FREE_TEXT: 'Short answer',
    MATCHING: 'Matching',
    CONJUGATION: 'Fill in the blank',
    READING: 'Reading comprehension',
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('submitting');
    setMessage(null);

    const response = await fetch(`/api/exercises/${exercise.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer }),
    });

    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || 'Submission failed.');
      setStatus('idle');
      return;
    }

    setMessage(`Score: ${data.score} / 100 · Earned ${data.earned} XP · Level ${data.level} · Streak ${data.streak}`);
    setStatus('completed');
    router.refresh();
  }

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/95 p-8 shadow-xl shadow-slate-950/20">
      <div className="mb-6 flex items-center justify-between gap-4 rounded-3xl bg-slate-950/90 px-5 py-4">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-brand-300">{labelMap[exercise.type] || 'Exercise'}</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{exercise.prompt}</h2>
        </div>
        <div className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-300">{exercise.points} XP</div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {exercise.type === 'MULTIPLE_CHOICE' && (
          <div className="space-y-4">
            <p className="text-slate-300">{exercise.data.question}</p>
            {exercise.data.options.map((option: string, index: number) => (
              <label key={option} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-slate-200 transition hover:border-brand-500">
                <input
                  type="radio"
                  name="choice"
                  checked={answer.choice === index}
                  onChange={() => setAnswer({ choice: index })}
                  className="h-4 w-4 accent-brand-400"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        )}

        {exercise.type === 'FREE_TEXT' && (
          <div className="space-y-4">
            <p className="text-slate-300">{exercise.data.prompt}</p>
            <textarea
              required
              value={answer.text}
              onChange={(event) => setAnswer({ ...answer, text: event.target.value })}
              rows={6}
              className="w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-4 text-white outline-none transition focus:border-brand-500"
            />
          </div>
        )}

        {exercise.type === 'MATCHING' && (
          <div className="space-y-4">
            <p className="text-slate-300">Match each prompt with the correct answer.</p>
            {exercise.data.pairs.map((pair: any, index: number) => (
              <div key={pair.left} className="grid gap-3 rounded-3xl border border-slate-800 bg-slate-950 px-4 py-4 sm:grid-cols-[1fr_1fr]">
                <span className="text-slate-300">{pair.left}</span>
                <select
                  className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-brand-500"
                  value={answer.matches[pair.left]}
                  onChange={(event) =>
                    setAnswer({
                      ...answer,
                      matches: { ...answer.matches, [pair.left]: event.target.value },
                    })
                  }
                >
                  <option value="">Select answer</option>
                  {exercise.data.pairs.map((option: any) => (
                    <option key={option.right} value={option.right}>
                      {option.right}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {exercise.type === 'CONJUGATION' && (
          <div className="space-y-4">
            <p className="text-slate-300">{exercise.data.sentence}</p>
            {exercise.data.answers.map((_: string, index: number) => (
              <input
                key={`${exercise.id}-blank-${index}`}
                required
                value={answer.values[index]}
                onChange={(event) => {
                  const values = [...answer.values];
                  values[index] = event.target.value;
                  setAnswer({ ...answer, values });
                }}
                placeholder={`Blank ${index + 1}`}
                className="w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-brand-500"
              />
            ))}
          </div>
        )}

        {exercise.type === 'READING' && (
          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-4 text-slate-200">
              <p>{exercise.data.passage}</p>
            </div>
            {exercise.data.questions.map((question: any, index: number) => (
              <label key={question.question} className="block text-slate-300">
                <span className="text-sm text-slate-400">{question.question}</span>
                <input
                  required
                  value={answer.responses[index]}
                  onChange={(event) =>
                    setAnswer({
                      ...answer,
                      responses: { ...answer.responses, [index]: event.target.value },
                    })
                  }
                  className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-brand-500"
                />
              </label>
            ))}
          </div>
        )}

        {message ? <div className="rounded-3xl border border-brand-500/40 bg-brand-500/10 px-4 py-4 text-sm text-brand-200">{message}</div> : null}

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'submitting' ? 'Submitting…' : 'Submit answer'}
        </button>
      </form>
    </div>
  );
}
