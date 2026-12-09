import type { VideoGuideData } from '../data/videoGuides';

export default function VideoGuide({ guide }: { guide: VideoGuideData }) {
  const base = import.meta.env.BASE_URL;
  return (
    <section className="mt-5 overflow-hidden rounded-xl border border-line bg-card" aria-label={`${guide.title} video`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-4">
        <h2 className="font-display text-xl">{guide.title}</h2>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-rust">2–3 min video · English audio · 中文字幕</p>
      </div>
      <video
        className="mt-3 block aspect-video w-full bg-deep"
        controls
        playsInline
        preload="metadata"
        poster={`${base}videos/${guide.id}.jpg`}
        data-testid={`video-${guide.id}`}
      >
        <source src={`${base}videos/${guide.id}.mp4`} type="video/mp4" />
        <track
          kind="subtitles"
          src={`${base}videos/${guide.id}.zh.vtt`}
          srcLang="zh-Hans"
          label="中文"
          default
        />
        Your browser does not support embedded video. The bilingual transcript is below.
      </video>
      <details className="border-t border-line px-4 py-3 text-sm">
        <summary className="cursor-pointer font-mono text-xs text-accent">Read the bilingual transcript / 阅读双语字幕</summary>
        <p className="mt-3 leading-6 text-soft">{guide.english}</p>
        <div className="mt-2 space-y-1.5 leading-6 text-soft">
          {guide.chinese.map((caption) => (
            <p key={caption} className="mb-0">{caption}</p>
          ))}
        </div>
      </details>
    </section>
  );
}
