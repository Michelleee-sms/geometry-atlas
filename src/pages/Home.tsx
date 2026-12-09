import { Link } from 'react-router-dom';
import { lessons, tracks } from '../data/tracks';
import ConeHero from '../components/ConeHero';

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-5">
      <section className="grid items-center gap-8 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-20">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-rust">
            An interactive field guide for math majors
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] md:text-6xl">
            Abstract geometry,
            <br />
            <span className="italic text-accent">made visible.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-7 text-soft">
            Ten core lessons and one optional foundation across three geometries. Build coordinates
            before exploring the projective plane, its invariant, and its conics — then compare
            hyperbolic models, distances, and isometries with interactive scenes and bilingual video guides.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/lesson/quadrics"
              className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent/90"
            >
              Start with quadric surfaces
            </Link>
            <Link
              to="/sandbox"
              className="rounded-lg border border-line bg-card px-5 py-2.5 text-sm text-ink transition hover:border-accent/50"
            >
              Open the 3D sandbox
            </Link>
          </div>
        </div>
        <ConeHero />
      </section>

      <section className="pb-16">
        <h2 className="mb-2 font-mono text-[11px] uppercase tracking-[0.22em] text-soft">
          The three tracks
        </h2>
        {tracks.map((track) => {
          const trackLessons = lessons.filter((l) => l.track === track.id && l.showInMenu !== false);
          return (
            <div key={track.id} data-testid={`track-${track.id}`} className="grid gap-4 border-t border-line py-8 md:grid-cols-[48px_1fr_1.15fr]">
              <span className="font-mono text-sm text-rust">{track.index}</span>
              <div>
                <h3 className="font-display text-2xl">{track.name}</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-soft">{track.blurb}</p>
              </div>
              <div>
                <div data-testid="core-lessons" className="space-y-2.5">
                  {trackLessons.map((lesson, index) => (
                    <Link
                      key={lesson.id}
                      to={`/lesson/${lesson.id}`}
                      className="group flex items-start gap-3 rounded-lg border border-transparent px-3 py-2.5 transition hover:border-line hover:bg-card"
                    >
                      <span className="pt-0.5 font-mono text-xs text-rust">{String(index + 1).padStart(2, '0')}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-ink">{lesson.title}</span>
                        <span className="mt-1 block text-xs leading-5 text-soft">{lesson.blurb}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2 pt-0.5">
                        <span className="hidden font-mono text-[10px] uppercase tracking-wide text-soft sm:inline">
                          {lesson.engine}
                        </span>
                        <span className="text-accent opacity-0 transition group-hover:opacity-100">→</span>
                      </span>
                    </Link>
                  ))}
                </div>
                {track.id === 'hyperbolic' && (
                  <Link
                    to="/lesson/hyperbolic-lines"
                    className="mt-3 block rounded-lg border border-dashed border-line px-3 py-2.5 text-xs leading-5 text-soft transition hover:border-rust/50 hover:text-ink"
                  >
                    <span className="font-mono uppercase tracking-wide text-rust">Optional foundation</span>
                    <span className="mt-1 block">A world without the parallel postulate →</span>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
        <p className="border-t border-line pt-6 text-xs leading-5 text-soft">
          Everything runs in your browser. GeoGebra 3D scenes stream their engine from geogebra.org;
          canvas and WebGL scenes are fully self-contained.
        </p>
      </section>
    </div>
  );
}
