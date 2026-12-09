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
            Eleven hands-on lessons across three geometries. Slice cones and quadrics, rotate axes
            to diagonalize a conic, send parallel lines to a common point at infinity, test the
            cross-ratio — then enter the hyperbolic plane and compare its models, distances and
            isometries.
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
          const trackLessons = lessons.filter((l) => l.track === track.id);
          return (
            <div key={track.id} className="grid gap-4 border-t border-line py-8 md:grid-cols-[48px_1fr_1.15fr]">
              <span className="font-mono text-sm text-rust">{track.index}</span>
              <div>
                <h3 className="font-display text-2xl">{track.name}</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-soft">{track.blurb}</p>
              </div>
              <div className="space-y-1.5">
                {trackLessons.map((lesson) => (
                  <Link
                    key={lesson.id}
                    to={`/lesson/${lesson.id}`}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-transparent px-3 py-2.5 transition hover:border-line hover:bg-card"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-ink">{lesson.title}</span>
                      <span className="mt-0.5 block truncate text-xs text-soft">{lesson.blurb}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-wide text-soft">
                        {lesson.engine}
                      </span>
                      <span className="text-accent opacity-0 transition group-hover:opacity-100">→</span>
                    </span>
                  </Link>
                ))}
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
