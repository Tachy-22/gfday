"use client";

import {
  useState, useRef, useCallback, useEffect,
  ChangeEvent,
} from "react";
import {
  motion, AnimatePresence,
  useInView, useScroll, useTransform,
  type MotionProps,
} from "framer-motion";

/* ============================================================
   TYPES
   ============================================================ */
interface TemplateData {
  coupleNames: string;
  headline:    string;
  tagline:     string;
  date:        string;
  metStory:    string;
  caption1:    string;
  caption2:    string;
  caption3:    string;
  loveNote:    string;
  signOff:     string;
  songTitle:   string;
  songArtist:  string;
  closingPoem: string;
  closingFrom: string;
}

interface Photos {
  photo1: string | null;
  photo2: string | null;
  photo3: string | null;
}

/* ============================================================
   CONSTANTS
   ============================================================ */
const PRESET_COLORS = [
  { label: "Rose",    value: "#C44B6A" },
  { label: "Blush",   value: "#D96B82" },
  { label: "Berry",   value: "#8C3A72" },
  { label: "Coral",   value: "#D9614E" },
  { label: "Plum",    value: "#A8587A" },
  { label: "Crimson", value: "#7B1F3E" },
  { label: "Sage",    value: "#4D7E68" },
  { label: "Navy",    value: "#314060" },
];

const DEFAULT_DATA: TemplateData = {
  coupleNames:  "You & Me",
  headline:     "For the one who\nmakes it all",
  tagline:      "Some people light up a room without trying. You light up my whole world.",
  date:         "August 1st · Girlfriend's Day",
  metStory:     "From the very first moment, something was different. The way you laughed, the way you saw the world — I knew this was the beginning of something I'd carry with me always.",
  caption1:     "Us, then.",
  caption2:     "That golden afternoon.",
  caption3:     "Still my favourite day.",
  loveNote:     "Every ordinary Tuesday with you feels like the best day of my life. Thank you for being patient, hilarious, brilliant, and impossibly lovely — all at once. I love every version of you.",
  signOff:      "yours, always",
  songTitle:    "Our Song",
  songArtist:   "Upload a track below",
  closingPoem:  "In all the noise of the world,\nyou are my quiet.\nIn all the ordinary days,\nyou are the extraordinary thing.\n\nHappy Girlfriend's Day.",
  closingFrom:  "With all my love ♡",
};

const WAVE_HEIGHTS = [
  28, 55, 40, 70, 35, 62, 48, 80, 38, 66, 30, 74,
  52, 42, 64, 28, 80, 48, 36, 70, 34, 58, 44, 72,
  32, 60, 44, 54, 78, 40,
];

const NAV_CHAPTERS = [
  { id: "s-cover",   label: "Opening"      },
  { id: "s-ch1",     label: "The Beginning" },
  { id: "s-ch2",     label: "Our Moments"   },
  { id: "s-ch3",     label: "Love Note"     },
  { id: "s-ch4",     label: "Our Song"      },
  { id: "s-closing", label: "Until Forever" },
];

const EDITOR_SECTIONS = [
  { id: "theme",   label: "Theme & Colour" },
  { id: "cover",   label: "Cover"          },
  { id: "ch1",     label: "Ch.1 — The Beginning" },
  { id: "ch2",     label: "Ch.2 — Our Moments"   },
  { id: "ch3",     label: "Ch.3 — Love Note"      },
  { id: "ch4",     label: "Ch.4 — Our Song"       },
  { id: "closing", label: "Closing"         },
];

/* ============================================================
   ANIMATION PRESETS
   ============================================================ */
const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp = (delay = 0, y = 28): MotionProps => ({
  initial: { opacity: 0, y },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.72, ease, delay },
});

const fadeIn = (delay = 0): MotionProps => ({
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.6, ease, delay },
});

const scaleReveal = (delay = 0): MotionProps => ({
  initial: { opacity: 0, scale: 0.93, y: 20 },
  whileInView: { opacity: 1, scale: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.8, ease, delay },
});

/* ============================================================
   HELPERS
   ============================================================ */
function fmt(s: number) {
  if (!isFinite(s) || s < 0) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/* ============================================================
   INLINE SVG ICONS
   ============================================================ */
const ChevronIcon = () => (
  <svg className="section-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlayIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5.14v14l11-7-11-7z" />
  </svg>
);

const PauseIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);

const VolIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M11 5L6 9H2v6h4l5 4V5z" strokeLinejoin="round" />
    <path d="M15.5 8.5a5 5 0 010 7" strokeLinecap="round" />
  </svg>
);

const MusicIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
    <path d="M9 18V5l12-2v13" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
);

const FsIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M8 3H5a2 2 0 00-2 2v3M16 3h3a2 2 0 012 2v3M8 21H5a2 2 0 01-2-2v-3M16 21h3a2 2 0 002-2v-3" strokeLinecap="round" />
  </svg>
);

const XIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
  </svg>
);

/* ============================================================
   PHOTO SLOT — PREVIEW (animated, click to upload)
   ============================================================ */
function PreviewPhotoSlot({
  src, onUpload, style,
}: {
  src: string | null;
  onUpload: (url: string) => void;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLInputElement>(null);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => ev.target?.result && onUpload(ev.target.result as string);
    r.readAsDataURL(f);
  };

  return (
    <div
      className="preview-photo-slot"
      style={style}
      onClick={() => ref.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && ref.current?.click()}
      aria-label="Click to upload photo"
    >
      {src ? (
        <img src={src} alt="Memory" />
      ) : (
        <div className="photo-empty">
          <div className="photo-empty-frame">
            <span />
            <div className="photo-empty-plus" />
          </div>
          <span className="photo-empty-label">Add photo</span>
        </div>
      )}
      <div className="photo-hover-overlay">
        <span className="photo-hover-label">Replace</span>
      </div>
      <input
        ref={ref} type="file" accept="image/*"
        style={{ display: "none" }} onChange={handleFile}
        onClick={(e) => { (e.target as HTMLInputElement).value = ""; }}
      />
    </div>
  );
}

/* ============================================================
   PHOTO SLOT — EDITOR
   ============================================================ */
function EditorPhotoSlot({ src, onUpload }: { src: string | null; onUpload: (url: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => ev.target?.result && onUpload(ev.target.result as string);
    r.readAsDataURL(f);
  };

  return (
    <button className="photo-slot-btn" type="button" onClick={() => ref.current?.click()}>
      {src ? (
        <>
          <img src={src} alt="" />
          <div className="photo-slot-overlay">
            <span className="photo-slot-overlay-text">Replace</span>
          </div>
        </>
      ) : (
        <div className="photo-slot-cross" />
      )}
      <input
        ref={ref} type="file" accept="image/*"
        style={{ display: "none" }} onChange={handleFile}
        onClick={(e) => { (e.target as HTMLInputElement).value = ""; }}
      />
    </button>
  );
}

/* ============================================================
   ANIMATED CHAPTER DIVIDER
   ============================================================ */
function ChapterDivider({ label }: { label: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <div ref={ref} className="ch-divider">
      <motion.div
        className="ch-divider-line"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 0.7, ease }}
        style={{ transformOrigin: "left center" }}
      />
      <motion.span
        className="ch-divider-label"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.55 }}
      >
        {label}
      </motion.span>
      <motion.div
        className="ch-divider-line"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 0.7, ease, delay: 0.15 }}
        style={{ transformOrigin: "right center" }}
      />
    </div>
  );
}

/* ============================================================
   DOT NAVIGATOR
   ============================================================ */
function DotNav({
  activeChapter,
  visited,
  onDotClick,
}: {
  activeChapter: number;
  visited: Set<number>;
  onDotClick: (id: string) => void;
}) {
  const total = NAV_CHAPTERS.length;
  const fillPct = total > 1 ? (activeChapter / (total - 1)) * 100 : 0;

  return (
    <div className="dot-nav">
      <div className="dot-nav-track" />
      <motion.div
        className="dot-nav-fill"
        animate={{ height: `${fillPct}%` }}
        transition={{ duration: 0.6, ease }}
      />
      {NAV_CHAPTERS.map((ch, i) => (
        <div
          key={ch.id}
          className="dot-nav-item"
          data-active={i === activeChapter}
          data-visited={visited.has(i) && i !== activeChapter}
          onClick={() => onDotClick(ch.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && onDotClick(ch.id)}
          aria-label={`Go to: ${ch.label}`}
        >
          <span className="dot-nav-label">{ch.label}</span>
          <motion.div
            className="dot-nav-dot"
            animate={
              i === activeChapter
                ? { scale: 1 }
                : {}
            }
          />
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   STORY TEMPLATE
   ============================================================ */
interface StoryTemplateProps {
  data: TemplateData;
  photos: Photos;
  playing: boolean;
  musicSrc: string | null;
  musicName: string;
  volume: number;
  currentTime: number;
  duration: number;
  progressPct: number;
  litBars: number;
  onTogglePlay: () => void;
  onSeek: (e: React.MouseEvent<HTMLDivElement>) => void;
  onVolumeChange: (v: number) => void;
  onPhotoUpload: (key: keyof Photos, url: string) => void;
  previewRef?: React.RefObject<HTMLDivElement | null>;
}

function StoryTemplate(props: StoryTemplateProps) {
  const {
    data, photos, playing, musicSrc, musicName,
    volume, currentTime, duration, progressPct, litBars,
    onTogglePlay, onSeek, onVolumeChange, onPhotoUpload,
    previewRef,
  } = props;

  /* Active chapter tracking for dot nav */
  const [activeChapter, setActiveChapter] = useState(0);
  const [visited, setVisited] = useState<Set<number>>(new Set([0]));

  useEffect(() => {
    const container = previewRef?.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = NAV_CHAPTERS.findIndex((c) => c.id === entry.target.id);
            if (idx !== -1) {
              setActiveChapter(idx);
              setVisited((v) => new Set([...v, idx]));
            }
          }
        });
      },
      { root: container, threshold: 0.4 }
    );

    NAV_CHAPTERS.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [previewRef]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <DotNav
        activeChapter={activeChapter}
        visited={visited}
        onDotClick={scrollTo}
      />

      <div className="story-root">

        {/* ============================== COVER ============================== */}
        <section id="s-cover" className="chapter-cover">
          {/* Decorative background glyph */}
          <div className="cover-bg-glyph" aria-hidden>♡</div>

          <motion.div
            className="cover-stamp"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.2 }}
          >
            <span className="cover-stamp-line" />
            {data.date}
            <span className="cover-stamp-line" />
          </motion.div>

          <motion.h1
            className="cover-headline"
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.4 }}
          >
            {data.headline.split("\n").map((line, i) =>
              i === 1
                ? <span key={i}><br /><em>{line}</em></span>
                : <span key={i}>{line}</span>
            )}
          </motion.h1>

          <motion.p
            className="cover-tagline"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.65 }}
          >
            {data.tagline}
          </motion.p>

          <motion.p
            className="cover-names"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.9 }}
          >
            {data.coupleNames}
          </motion.p>

          {/* Scroll cue */}
          <motion.div
            className="cover-scroll-indicator"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.7 }}
          >
            <motion.div
              className="scroll-indicator-line"
              animate={{ height: [32, 56, 32] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
            />
          </motion.div>
        </section>

        {/* ============================== CH 1 ============================== */}
        <ChapterDivider label="Chapter One" />

        <section id="s-ch1">
          <motion.span className="ch-eyebrow" {...fadeUp(0)}>
            01 — The day we met
          </motion.span>
          <motion.h2 className="ch-title" {...fadeUp(0.1)}>
            Where it all began.
          </motion.h2>
          <motion.p className="ch-body" {...fadeUp(0.2)}>
            {data.metStory}
          </motion.p>

          <div className="ch1-photos">
            <motion.div {...scaleReveal(0.1)}>
              <PreviewPhotoSlot
                src={photos.photo1}
                onUpload={(url) => onPhotoUpload("photo1", url)}
              />
            </motion.div>
            <motion.div {...scaleReveal(0.25)}>
              <PreviewPhotoSlot
                src={photos.photo2}
                onUpload={(url) => onPhotoUpload("photo2", url)}
              />
            </motion.div>
          </div>
        </section>

        {/* ============================== CH 2 ============================== */}
        <ChapterDivider label="Chapter Two" />

        <section id="s-ch2">
          <motion.span className="ch-eyebrow" {...fadeUp(0)}>
            02 — Our moments
          </motion.span>
          <motion.h2 className="ch-title" {...fadeUp(0.1)}>
            A thousand little memories.
          </motion.h2>
          <motion.p className="ch-body" {...fadeUp(0.2)}>
            Every snapshot I keep coming back to. Every ordinary, extraordinary day.
          </motion.p>

          <div className="ch2-photos">
            {(["photo1", "photo2", "photo3"] as (keyof Photos)[]).map((k, i) => (
              <motion.div key={k} {...scaleReveal(i * 0.12)}>
                <PreviewPhotoSlot
                  src={photos[k]}
                  onUpload={(url) => onPhotoUpload(k, url)}
                />
                <motion.p
                  className="photo-caption"
                  {...fadeIn(i * 0.12 + 0.2)}
                >
                  {[data.caption1, data.caption2, data.caption3][i]}
                </motion.p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ============================== CH 3 ============================== */}
        <ChapterDivider label="Chapter Three" />

        <section id="s-ch3">
          <motion.span className="ch-eyebrow" {...fadeUp(0)}>
            03 — A love note
          </motion.span>
          <motion.h2 className="ch-title" {...fadeUp(0.1)}>
            Words I mean more than anything.
          </motion.h2>

          <motion.div
            className="love-note-card"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.9, ease, delay: 0.15 }}
          >
            <p className="love-note-text">{data.loveNote}</p>
            <p className="love-note-sig">— {data.signOff}</p>
          </motion.div>
        </section>

        {/* ============================== CH 4 ============================== */}
        <ChapterDivider label="Chapter Four" />

        <section id="s-ch4">
          <motion.span className="ch-eyebrow" {...fadeUp(0)}>
            04 — Our song
          </motion.span>
          <motion.h2 className="ch-title" {...fadeUp(0.1)}>
            Play it. You&apos;ll know why.
          </motion.h2>

          <motion.div
            className="song-card"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.85, ease, delay: 0.1 }}
          >
            <div className="song-glow" />

            {musicSrc ? (
              <>
                <div>
                  <span className="song-tag">Now Playing</span>
                  <p className="song-title">{musicName || data.songTitle}</p>
                  <p className="song-artist">{data.songArtist}</p>
                </div>

                {/* Animated waveform */}
                <div className="song-waveform">
                  {WAVE_HEIGHTS.map((h, i) => (
                    <div
                      key={i}
                      className={`wave-bar${i < litBars ? " lit" : ""}${playing ? " playing" : ""}`}
                      style={{
                        height: `${h}%`,
                        "--wave-dur": `${0.6 + (i % 5) * 0.08}s`,
                        "--wave-delay": `${(i * 0.04) % 0.4}s`,
                      } as React.CSSProperties}
                    />
                  ))}
                </div>

                <div className="song-controls">
                  <button className="song-play" onClick={onTogglePlay} aria-label={playing ? "Pause" : "Play"}>
                    {playing ? <PauseIcon size={20} /> : <PlayIcon size={20} />}
                  </button>
                  <div className="song-timeline">
                    <div
                      className="song-track" onClick={onSeek}
                      role="progressbar" aria-valuenow={progressPct}
                    >
                      <div className="song-track-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                    <div className="song-times">
                      <span>{fmt(currentTime)}</span>
                      <span>{fmt(duration)}</span>
                    </div>
                  </div>
                </div>

                <div className="song-vol-row">
                  <span className="song-vol-icon"><VolIcon size={14} /></span>
                  <input
                    className="song-vol-slider"
                    type="range" min={0} max={1} step={0.01}
                    value={volume}
                    onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                    aria-label="Volume"
                  />
                </div>
              </>
            ) : (
              <p className="song-no-music">
                Upload a song in the editor
                <br />
                and it will play right here.
              </p>
            )}
          </motion.div>
        </section>

        {/* ============================== CLOSING ============================== */}
        <ChapterDivider label="Fin" />

        <section id="s-closing" className="chapter-closing">
          <motion.span className="ch-eyebrow" {...fadeUp(0)}>
            05 — Until forever
          </motion.span>
          <motion.h2 className="ch-title" {...fadeUp(0.1)}>
            The end. And the beginning.
          </motion.h2>

          <div style={{ marginTop: 36, textAlign: "center" }}>
            <motion.p className="closing-poem" {...fadeUp(0.2, 24)}>
              {data.closingPoem}
            </motion.p>

            <motion.div
              className="closing-ornament"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <motion.div
                className="closing-ornament-line"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: 0.7, duration: 0.6, ease }}
                style={{ transformOrigin: "right center" }}
              />
              <span className="closing-ornament-heart">♡</span>
              <motion.div
                className="closing-ornament-line"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: 0.7, duration: 0.6, ease }}
                style={{ transformOrigin: "left center" }}
              />
            </motion.div>

            <motion.p className="closing-from" {...fadeIn(0.9)}>
              {data.closingFrom}
            </motion.p>
          </div>
        </section>

      </div>
    </>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function GFDayPage() {
  const [data,         setData]         = useState<TemplateData>(DEFAULT_DATA);
  const [photos,       setPhotos]       = useState<Photos>({ photo1: null, photo2: null, photo3: null });
  const [accent,       setAccent]       = useState("#C44B6A");
  const [openSection,  setOpenSection]  = useState<string | null>("cover");
  const [fullscreen,   setFullscreen]   = useState(false);

  /* Music */
  const [musicSrc,    setMusicSrc]    = useState<string | null>(null);
  const [musicName,   setMusicName]   = useState("");
  const [playing,     setPlaying]     = useState(false);
  const [volume,      setVolume]      = useState(0.55);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration,    setDuration]    = useState(0);

  const audioRef     = useRef<HTMLAudioElement | null>(null);
  const rafRef       = useRef<number | null>(null);
  const musicFileRef = useRef<HTMLInputElement>(null);
  const previewRef   = useRef<HTMLDivElement>(null);

  /* Accent CSS var */
  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accent);
  }, [accent]);

  /* Volume */
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  /* Tick RAF */
  const tick = useCallback(() => {
    if (!audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  /* Play / Pause */
  const togglePlay = useCallback(() => {
    if (!audioRef.current || !musicSrc) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    } else {
      audioRef.current.play();
      setPlaying(true);
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [playing, musicSrc, tick]);

  /* Auto-play when music loads */
  useEffect(() => {
    if (!musicSrc || !audioRef.current) return;
    audioRef.current.load();
    const onMeta = () => {
      setDuration(audioRef.current?.duration || 0);
      audioRef.current?.play()
        .then(() => {
          setPlaying(true);
          rafRef.current = requestAnimationFrame(tick);
        })
        .catch(() => {});
    };
    audioRef.current.addEventListener("loadedmetadata", onMeta);
    return () => audioRef.current?.removeEventListener("loadedmetadata", onMeta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [musicSrc]);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  /* Music upload */
  const handleMusicFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setMusicSrc(URL.createObjectURL(f));
    setMusicName(f.name.replace(/\.[^/.]+$/, ""));
    setPlaying(false);
    setCurrentTime(0);
  };

  const removeMusic = () => {
    audioRef.current?.pause();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setMusicSrc(null); setMusicName("");
    setPlaying(false); setCurrentTime(0); setDuration(0);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    audioRef.current.currentTime = ((e.clientX - r.left) / r.width) * duration;
  };

  /* Derived */
  const progressPct = duration ? (currentTime / duration) * 100 : 0;
  const litBars     = Math.floor((progressPct / 100) * WAVE_HEIGHTS.length);

  const set = (f: keyof TemplateData) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setData((p) => ({ ...p, [f]: e.target.value }));

  const setPhoto = (k: keyof Photos, url: string) =>
    setPhotos((p) => ({ ...p, [k]: url }));

  const toggle = (id: string) => setOpenSection((p) => p === id ? null : id);

  /* Shared story props */
  const storyProps: StoryTemplateProps = {
    data, photos, playing, musicSrc, musicName,
    volume, currentTime, duration, progressPct, litBars,
    onTogglePlay: togglePlay,
    onSeek: handleSeek,
    onVolumeChange: setVolume,
    onPhotoUpload: setPhoto,
    previewRef,
  };

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <>
      {musicSrc && <audio ref={audioRef} src={musicSrc} loop preload="metadata" />}

      {/* Fullscreen */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div
            className="fullscreen-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <button
              className="fullscreen-exit"
              onClick={() => setFullscreen(false)}
              id="btn-exit-fullscreen"
              aria-label="Exit fullscreen"
            >
              <XIcon /> Exit Preview
            </button>
            <StoryTemplate {...storyProps} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Two-panel shell */}
      <div className="app-shell">

        {/* =================== EDITOR =================== */}
        <aside className="editor-panel" aria-label="Template editor">
          <div className="editor-header">
            <div className="editor-wordmark">
              <span className="editor-wordmark-text">Sweetheart Studio</span>
              <span className="editor-wordmark-badge">GF Day</span>
            </div>
            <p className="editor-sub">Template Editor</p>
          </div>

          <div className="editor-scroll">
            {EDITOR_SECTIONS.map((sec, idx) => (
              <div className="editor-section" key={sec.id}>
                <button
                  className="section-trigger"
                  onClick={() => toggle(sec.id)}
                  data-active={openSection === sec.id}
                  aria-expanded={openSection === sec.id}
                  id={`sect-${sec.id}`}
                >
                  <div className="section-trigger-left">
                    <span className="section-num">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="section-trigger-title">{sec.label}</span>
                  </div>
                  <ChevronIcon />
                </button>

                <AnimatePresence initial={false}>
                  {openSection === sec.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                      style={{ overflow: "hidden" }}
                    >
                      <div className="section-body">

                        {/* THEME */}
                        {sec.id === "theme" && (
                          <>
                            <div>
                              <span className="field-label">Presets</span>
                              <div className="swatch-row">
                                {PRESET_COLORS.map((c) => (
                                  <button
                                    key={c.value}
                                    className={`swatch${accent === c.value ? " active" : ""}`}
                                    style={{ background: c.value }}
                                    onClick={() => setAccent(c.value)}
                                    title={c.label}
                                    aria-label={`Colour: ${c.label}`}
                                    id={`swatch-${c.label.toLowerCase()}`}
                                  />
                                ))}
                              </div>
                            </div>
                            <div>
                              <span className="field-label">Custom</span>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <input
                                  type="color" className="color-custom-input"
                                  value={accent}
                                  onChange={(e) => setAccent(e.target.value)}
                                  id="color-custom"
                                  aria-label="Custom accent colour"
                                />
                                <span className="color-hex">{accent.toUpperCase()}</span>
                              </div>
                            </div>
                          </>
                        )}

                        {/* COVER */}
                        {sec.id === "cover" && (
                          <>
                            <div>
                              <label className="field-label" htmlFor="inp-names">Names</label>
                              <input id="inp-names" className="text-input" value={data.coupleNames} onChange={set("coupleNames")} placeholder="You & Her name" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-headline">Headline</label>
                              <textarea id="inp-headline" className="text-input" rows={2} value={data.headline} onChange={set("headline")} placeholder="Two-line headline…" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-tagline">Tagline</label>
                              <textarea id="inp-tagline" className="text-input" rows={2} value={data.tagline} onChange={set("tagline")} placeholder="One beautiful line…" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-date">Date</label>
                              <input id="inp-date" className="text-input" value={data.date} onChange={set("date")} placeholder="August 1st · Girlfriend's Day" />
                            </div>
                          </>
                        )}

                        {/* CH1 */}
                        {sec.id === "ch1" && (
                          <>
                            <div>
                              <label className="field-label" htmlFor="inp-met">Your Story</label>
                              <textarea id="inp-met" className="text-input" rows={4} value={data.metStory} onChange={set("metStory")} placeholder="How did you meet…" />
                            </div>
                            <div>
                              <span className="field-label">Photos</span>
                              <div className="photo-slots-grid">
                                <EditorPhotoSlot src={photos.photo1} onUpload={(u) => setPhoto("photo1", u)} />
                                <EditorPhotoSlot src={photos.photo2} onUpload={(u) => setPhoto("photo2", u)} />
                              </div>
                            </div>
                          </>
                        )}

                        {/* CH2 */}
                        {sec.id === "ch2" && (
                          <>
                            <div>
                              <span className="field-label">Moment Photos</span>
                              <div className="photo-slots-grid three">
                                <EditorPhotoSlot src={photos.photo1} onUpload={(u) => setPhoto("photo1", u)} />
                                <EditorPhotoSlot src={photos.photo2} onUpload={(u) => setPhoto("photo2", u)} />
                                <EditorPhotoSlot src={photos.photo3} onUpload={(u) => setPhoto("photo3", u)} />
                              </div>
                            </div>
                            {(["caption1", "caption2", "caption3"] as const).map((k, i) => (
                              <div key={k}>
                                <label className="field-label" htmlFor={`inp-${k}`}>Caption {i + 1}</label>
                                <input id={`inp-${k}`} className="text-input" value={data[k]} onChange={set(k)} placeholder="A sweet caption…" />
                              </div>
                            ))}
                          </>
                        )}

                        {/* CH3 */}
                        {sec.id === "ch3" && (
                          <>
                            <div>
                              <label className="field-label" htmlFor="inp-note">The Note</label>
                              <textarea id="inp-note" className="text-input" rows={5} value={data.loveNote} onChange={set("loveNote")} placeholder="Write from the heart…" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-signoff">Sign-off</label>
                              <input id="inp-signoff" className="text-input" value={data.signOff} onChange={set("signOff")} placeholder="yours, always" />
                            </div>
                          </>
                        )}

                        {/* CH4: MUSIC */}
                        {sec.id === "ch4" && (
                          <>
                            {!musicSrc ? (
                              <div
                                className="music-dropzone"
                                onClick={() => musicFileRef.current?.click()}
                                role="button" tabIndex={0}
                                onKeyDown={(e) => e.key === "Enter" && musicFileRef.current?.click()}
                                id="music-dropzone"
                              >
                                <div className="music-dropzone-icon"><MusicIcon /></div>
                                <p className="music-dropzone-text">Click to upload a song</p>
                                <p className="music-dropzone-sub">MP3 · WAV · M4A · FLAC</p>
                                <input
                                  ref={musicFileRef} type="file" accept="audio/*"
                                  style={{ display: "none" }} onChange={handleMusicFile}
                                  id="music-file-input"
                                />
                              </div>
                            ) : (
                              <div className="music-loaded">
                                <div className="music-loaded-row">
                                  <div className={`music-vinyl${playing ? " spinning" : ""}`} />
                                  <div className="music-info">
                                    <p className="music-track-name">{musicName}</p>
                                    <p className="music-track-status">
                                      {playing ? "Playing across the story" : "Paused"}
                                    </p>
                                  </div>
                                  <button
                                    className="music-play-btn"
                                    onClick={togglePlay}
                                    aria-label={playing ? "Pause" : "Play"}
                                    id="editor-play"
                                  >
                                    {playing ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                                  </button>
                                </div>
                                <div className="music-time-row">
                                  <span className="music-timestamp">{fmt(currentTime)}</span>
                                  <div className="music-progress-track" onClick={handleSeek}>
                                    <div className="music-progress-fill" style={{ width: `${progressPct}%` }} />
                                  </div>
                                  <span className="music-timestamp">{fmt(duration)}</span>
                                </div>
                                <div className="music-vol-row">
                                  <span className="music-vol-icon"><VolIcon /></span>
                                  <input
                                    className="music-vol-slider"
                                    type="range" min={0} max={1} step={0.01}
                                    value={volume}
                                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                                    aria-label="Volume" id="editor-volume"
                                  />
                                </div>
                                <button className="music-remove" onClick={removeMusic} id="music-remove">
                                  Remove track
                                </button>
                              </div>
                            )}
                            <div>
                              <label className="field-label" htmlFor="inp-song-title">Display Name</label>
                              <input id="inp-song-title" className="text-input" value={data.songTitle} onChange={set("songTitle")} placeholder="Our Song" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-song-artist">Artist</label>
                              <input id="inp-song-artist" className="text-input" value={data.songArtist} onChange={set("songArtist")} placeholder="Artist name…" />
                            </div>
                          </>
                        )}

                        {/* CLOSING */}
                        {sec.id === "closing" && (
                          <>
                            <div>
                              <label className="field-label" htmlFor="inp-poem">Poem / Message</label>
                              <textarea id="inp-poem" className="text-input" rows={7} value={data.closingPoem} onChange={set("closingPoem")} placeholder="A poem, a quote, or your own words…" />
                            </div>
                            <div>
                              <label className="field-label" htmlFor="inp-closing-from">Closing Line</label>
                              <input id="inp-closing-from" className="text-input" value={data.closingFrom} onChange={set("closingFrom")} placeholder="With all my love ♡" />
                            </div>
                          </>
                        )}

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          <div className="editor-footer">
            <button
              className="preview-cta-btn"
              onClick={() => setFullscreen(true)}
              id="btn-fullscreen"
              aria-label="Fullscreen preview"
            >
              <FsIcon />
              Preview Full Story
            </button>
          </div>
        </aside>

        {/* =================== PREVIEW =================== */}
        <main
          className="preview-panel"
          ref={previewRef}
          aria-label="Story preview"
        >
          <div className="preview-toolbar">
            <span className="toolbar-live-pill">
              <span className="toolbar-live-dot" />
              Live Preview
            </span>
            <div className="toolbar-actions">
              {musicSrc && (
                <button
                  className="toolbar-btn"
                  onClick={togglePlay}
                  id="preview-play"
                  aria-label={playing ? "Pause music" : "Play music"}
                >
                  {playing ? <PauseIcon size={11} /> : <PlayIcon size={11} />}
                  {playing ? "Pause" : "Play"}
                </button>
              )}
              <button
                className="toolbar-btn dark"
                onClick={() => setFullscreen(true)}
                id="preview-fullscreen"
                aria-label="Open fullscreen"
              >
                <FsIcon /> Fullscreen
              </button>
            </div>
          </div>

          <StoryTemplate {...storyProps} />
        </main>
      </div>
    </>
  );
}
