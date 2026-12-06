import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { EXERCISES } from '../data/exercises';
import { tracks } from '../data/tracks';
import ExerciseSet from './ExerciseSet';

export default function LessonLayout({
  trackId,
  lessonId,
  title,
  tagline,
  viz,
  theory,
  prompts,
}: {
  trackId: string;
  lessonId: keyof typeof EXERCISES;
  title: string;
  tagline: string;
  viz: ReactNode;
  theory: ReactNode;
  prompts: string[];
}) {
  const track = tracks.find((t) => t.id === trackId)!;
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link to="/" className="font-mono text-xs text-soft transition hover:text-accent">
        ← All tracks
      </Link>
      <div className="mb-8 mt-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-rust">
          {track.index} · {track.name}
        </p>
        <h1 className="mt-2 font-display text-4xl md:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-7 text-soft">{tagline}</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">{viz}</div>
        <aside className="min-w-0 space-y-8">
          <div className="theory">{theory}</div>
          <div className="rounded-xl border border-line bg-card p-5">
            <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink">Try this</h3>
            <ol className="space-y-3">
              {prompts.map((p, i) => (
                <li key={i} className="flex gap-3 text-sm leading-6 text-soft">
                  <span className="shrink-0 font-mono text-rust">{String(i + 1).padStart(2, '0')}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
      <ExerciseSet exercises={EXERCISES[lessonId]} />
    </div>
  );
}
