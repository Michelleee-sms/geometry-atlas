import { useState } from 'react';
import type { Exercise } from '../data/exercises';

const letters = ['A', 'B', 'C', 'D'];

export default function ExerciseSet({ exercises }: { exercises: Exercise[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  return (
    <section className="mt-12 border-t border-line pt-8" aria-labelledby="exercise-heading" data-testid="exercise-set">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-rust">Practice · with answers</p>
      <h2 id="exercise-heading" className="mt-2 font-display text-3xl">Check your understanding</h2>
      <p className="mt-2 text-sm leading-6 text-soft">Choose an option to see the answer and why it works.</p>
      <div className="mt-7 grid gap-x-10 gap-y-8 lg:grid-cols-2">
        {exercises.map((exercise, exerciseIndex) => {
          const selected = answers[exercise.id];
          const answered = selected !== undefined;
          const correct = selected === exercise.answer;
          return (
            <fieldset key={exercise.id} className="min-w-0 border-t border-line pt-4" data-testid={`exercise-${exercise.id}`}>
              <legend className="w-full pt-4 text-[15px] font-medium leading-6 text-ink">
                <span className="mr-3 font-mono text-xs text-rust">{String(exerciseIndex + 1).padStart(2, '0')}</span>{' '}
                {exercise.question}
              </legend>
              <div className="mt-4 space-y-2">
                {exercise.options.map((option, optionIndex) => (
                  <label
                    key={option}
                    className={`flex cursor-pointer items-start gap-3 rounded-md px-3 py-2 text-sm leading-6 transition ${
                      answered && optionIndex === exercise.answer
                        ? 'bg-accent/5 text-ink'
                        : 'text-soft hover:bg-black/[0.025] hover:text-ink'
                    }`}
                  >
                    <input
                      type="radio"
                      name={exercise.id}
                      value={optionIndex}
                      checked={selected === optionIndex}
                      onChange={() => setAnswers((current) => ({ ...current, [exercise.id]: optionIndex }))}
                      className="mt-1.5 size-3.5 shrink-0 accent-[#3b4ed8]"
                    />
                    <span><span className="mr-2 font-mono text-xs">{letters[optionIndex]}.</span>{' '}{option}</span>
                  </label>
                ))}
              </div>
              {answered && (
                <p className="mt-3 border-l-2 border-accent pl-3 text-sm leading-6 text-soft" role="status" data-testid={`answer-${exercise.id}`}>
                  <strong className="font-medium text-ink">{correct ? 'Correct.' : `Not quite. The correct answer is ${letters[exercise.answer]}.`}</strong>{' '}
                  {exercise.explanation}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>
    </section>
  );
}
