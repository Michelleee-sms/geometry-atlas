import { Suspense } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { lessons } from '../data/tracks';

export default function LessonPage() {
  const { id } = useParams();
  const idx = lessons.findIndex((l) => l.id === id);
  if (idx < 0) return <Navigate to="/" replace />;
  const lesson = lessons[idx];
  const prev = lessons[idx - 1];
  const next = lessons[idx + 1];
  return (
    <>
      <Suspense
        fallback={<div className="p-16 text-center font-mono text-xs text-soft">Loading lesson…</div>}
      >
        <lesson.Component key={lesson.id} />
      </Suspense>
      <nav className="mx-auto flex max-w-6xl justify-between gap-4 px-5 pb-12 font-mono text-xs">
        {prev ? (
          <Link to={`/lesson/${prev.id}`} className="text-soft transition hover:text-accent">
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/lesson/${next.id}`} className="text-soft transition hover:text-accent">
            {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
