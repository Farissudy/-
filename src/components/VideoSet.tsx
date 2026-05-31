/*
Noir Romance / Glassmorphism
- Cinematic video set with crossfade transitions and music ducking
*/

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GlassCard } from "@/components/GlassCard";
import { galleryVideos, type GalleryVideo } from "@/assets/videos/galleryVideos";
import { APP } from "@/content/appContent";
import { audioEngine } from "@/lib/audioEngine";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";

const CROSSFADE_S = 0.75;

function videoSrc(src: string) {
  const path = src.replace(/^\.\//, "");
  const base = import.meta.env.BASE_URL || "/";
  return base.endsWith("/") ? `${base}${path}` : `${base}/${path}`;
}

function waitForVideo(v: HTMLVideoElement) {
  return new Promise<boolean>((resolve) => {
    if (v.readyState >= 2) {
      resolve(true);
      return;
    }
    const onReady = () => {
      cleanup();
      resolve(true);
    };
    const onErr = () => {
      cleanup();
      resolve(false);
    };
    const cleanup = () => {
      v.removeEventListener("canplay", onReady);
      v.removeEventListener("error", onErr);
    };
    v.addEventListener("canplay", onReady, { once: true });
    v.addEventListener("error", onErr, { once: true });
  });
}

export function VideoSet() {
  const total = galleryVideos.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showcase, setShowcase] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeLayer, setActiveLayer] = useState<0 | 1>(0);
  const [transitioning, setTransitioning] = useState(false);

  const videoARef = useRef<HTMLVideoElement>(null);
  const videoBRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const showcaseRef = useRef(false);
  const transitioningRef = useRef(false);

  const current = galleryVideos[currentIndex] ?? galleryVideos[0];
  const activeRef = activeLayer === 0 ? videoARef : videoBRef;
  const inactiveRef = activeLayer === 0 ? videoBRef : videoARef;

  useEffect(() => {
    indexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    showcaseRef.current = showcase;
  }, [showcase]);

  const changeMute = useCallback((isMuted: boolean) => {
    setMuted(isMuted);
    if (videoARef.current) videoARef.current.muted = isMuted;
    if (videoBRef.current) videoBRef.current.muted = isMuted;
  }, []);

  const releaseMusicIfIdle = useCallback(() => {
    if (!showcaseRef.current) {
      audioEngine.releaseMusicAfterVideo();
    }
  }, []);

  const holdMusic = useCallback(() => {
    audioEngine.holdMusicForVideo();
  }, []);

  const playVideo = useCallback(async (v: HTMLVideoElement) => {
    try {
      changeMute(false); // Unmute video before playing
      holdMusic();
      await v.play();
      setPlaying(true);
      setLoadError(null);
      return true;
    } catch {
      setPlaying(false);
      releaseMusicIfIdle();
      return false;
    }
  }, [changeMute, holdMusic, releaseMusicIfIdle]);

  const transitionTo = useCallback(
    async (index: number, autoplay: boolean) => {
      if (total === 0 || transitioningRef.current) return;
      const nextIndex = ((index % total) + total) % total;
      const item = galleryVideos[nextIndex];
      if (!item) return;

      const sameClip = nextIndex === indexRef.current;
      const active = activeRef.current;
      const inactive = inactiveRef.current;
      if (!active || !inactive) return;

      if (sameClip) {
        setLoadError(null);
        if (autoplay && active.paused) await playVideo(active);
        return;
      }

      transitioningRef.current = true;
      setTransitioning(true);
      setLoadError(null);
      setProgress(0);

      const url = videoSrc(item.src);
      inactive.pause();
      inactive.src = url;
      inactive.load();

      const ok = await waitForVideo(inactive);
      if (!ok) {
        setLoadError("تعذّر تحميل الفيديو");
        transitioningRef.current = false;
        setTransitioning(false);
        return;
      }

      if (autoplay) {
        inactive.currentTime = 0;
        await playVideo(inactive);
      }

      setActiveLayer((l) => (l === 0 ? 1 : 0));
      setCurrentIndex(nextIndex);
      indexRef.current = nextIndex;

      window.setTimeout(() => {
        active.pause();
        active.currentTime = 0;
        transitioningRef.current = false;
        setTransitioning(false);
      }, CROSSFADE_S * 1000);
    },
    [activeRef, inactiveRef, playVideo, total]
  );

  useEffect(() => {
    const v = videoARef.current;
    if (!v || !galleryVideos[0]) return;
    v.src = videoSrc(galleryVideos[0].src);
    v.load();
  }, []);

  useEffect(() => {
    const v = activeRef.current;
    if (!v) return;

    const onTime = () => {
      if (v.duration) setProgress(v.currentTime / v.duration);
    };
    const onMeta = () => setDuration(v.duration || 0);
    const onPlay = () => {
      setPlaying(true);
      holdMusic();
    };
    const onPause = () => {
      setPlaying(false);
      if (!transitioningRef.current && !showcaseRef.current) {
        releaseMusicIfIdle();
      }
    };
    const onEnded = () => {
      setPlaying(false);
      if (showcaseRef.current && total > 0) {
        void transitionTo(indexRef.current + 1, true);
      } else {
        releaseMusicIfIdle();
      }
    };
    const onError = () => {
      setLoadError("تعذّر تشغيل الفيديو");
      releaseMusicIfIdle();
    };

    v.addEventListener("timeupdate", onTime);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("ended", onEnded);
    v.addEventListener("error", onError);

    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("error", onError);
    };
  }, [activeLayer, activeRef, holdMusic, releaseMusicIfIdle, total, transitionTo]);

  useEffect(() => {
    // Pause background music when entering the video player tab
    audioEngine.holdMusicForVideo();

    return () => {
      // Resume background music when exiting the video player tab
      audioEngine.releaseMusicAfterVideo();
    };
  }, []);

  const selectVideo = useCallback((index: number) => {
    playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    changeMute(false); // Play audio automatically!
    void transitionTo(index, true);
  }, [changeMute, transitionTo]);

  const togglePlay = useCallback(async () => {
    const v = activeRef.current;
    if (!v) return;
    if (v.paused) {
      changeMute(false); // Play audio automatically!
      await playVideo(v);
    } else {
      v.pause();
      setPlaying(false);
      releaseMusicIfIdle();
    }
  }, [activeRef, changeMute, playVideo, releaseMusicIfIdle]);

  const startShowcase = useCallback(async () => {
    setShowcase(true);
    showcaseRef.current = true;
    holdMusic();
    changeMute(false); // Play audio automatically!
    await transitionTo(0, true);
  }, [holdMusic, changeMute, transitionTo]);

  const stopShowcase = useCallback(() => {
    setShowcase(false);
    showcaseRef.current = false;
    activeRef.current?.pause();
    setPlaying(false);
    audioEngine.releaseMusicAfterVideo();
  }, [activeRef]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === "input" || activeTag === "textarea" || activeTag === "select") {
        return;
      }

      const v = activeRef.current;
      if (!v) return;

      switch (e.key) {
        case " ": {
          e.preventDefault();
          void togglePlay();
          break;
        }
        case "ArrowLeft": {
          e.preventDefault();
          if (e.shiftKey) {
            void transitionTo(indexRef.current - 1, true);
          } else {
            v.currentTime = Math.max(0, v.currentTime - 5);
          }
          break;
        }
        case "ArrowRight": {
          e.preventDefault();
          if (e.shiftKey) {
            void transitionTo(indexRef.current + 1, true);
          } else {
            v.currentTime = Math.min(v.duration || 0, v.currentTime + 5);
          }
          break;
        }
        case "ArrowUp": {
          e.preventDefault();
          if (v.muted) {
            changeMute(false);
          }
          v.volume = Math.min(1, v.volume + 0.1);
          break;
        }
        case "ArrowDown": {
          e.preventDefault();
          v.volume = Math.max(0, v.volume - 0.1);
          break;
        }
        case "m":
        case "M": {
          e.preventDefault();
          changeMute(!v.muted);
          break;
        }
        case "f":
        case "F": {
          e.preventDefault();
          if (showcaseRef.current) {
            stopShowcase();
          } else {
            void startShowcase();
          }
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeRef, togglePlay, transitionTo, changeMute, startShowcase, stopShowcase]);

  if (total === 0) {
    return (
      <GlassCard className="mt-3">
        <div className="p-6 text-center text-muted-foreground text-[13px]">لا توجد فيديوهات بعد.</div>
      </GlassCard>
    );
  }

  return (
    <div className="pt-3 grid gap-5 sm:gap-6">
      <motion.div
        ref={playerRef}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative"
      >
        <div className="absolute -inset-1 rounded-[28px] bg-gradient-to-r from-primary/40 via-pink-400/20 to-primary/30 blur-xl opacity-70 animate-pulse" />
        <GlassCard className="relative overflow-hidden ring-1 ring-primary/25">
          <div className="p-3 sm:p-4">
            <div className="flex items-center gap-2 pb-2">
              <Clapperboard className="h-4 w-4 text-primary shrink-0" />
              <div className="text-[11px] sm:text-[12px] text-muted-foreground uppercase tracking-wider">
                {APP.videoSetTagline}
              </div>
            </div>
            <div className="text-[15px] sm:text-[17px] font-extrabold leading-snug text-primary/95">
              {APP.videoSetTaglineAr}
            </div>

            <div 
              className="relative mt-3 aspect-video overflow-hidden rounded-[20px] sm:rounded-[24px] bg-black/60 shadow-[0_24px_60px_oklch(0.05_0.02_350/55%)] cursor-pointer group/player"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest(".pointer-events-auto:not(.absolute.inset-0)")) {
                  return;
                }
                void togglePlay();
              }}
            >
              <motion.video
                ref={videoARef}
                playsInline
                muted={muted}
                preload="auto"
                className="absolute inset-0 h-full w-full object-cover"
                animate={{
                  opacity: activeLayer === 0 ? 1 : 0,
                  scale: activeLayer === 0 ? 1 : 1.05,
                  filter: activeLayer === 0 ? "blur(0px)" : "blur(6px)",
                }}
                transition={{ duration: CROSSFADE_S, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.video
                ref={videoBRef}
                playsInline
                muted={muted}
                preload="auto"
                className="absolute inset-0 h-full w-full object-cover"
                animate={{
                  opacity: activeLayer === 1 ? 1 : 0,
                  scale: activeLayer === 1 ? 1 : 1.05,
                  filter: activeLayer === 1 ? "blur(0px)" : "blur(6px)",
                }}
                transition={{ duration: CROSSFADE_S, ease: [0.22, 1, 0.36, 1] }}
              />

              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={current?.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-x-0 bottom-0 z-20 p-3 sm:p-4 pointer-events-none"
                >
                  <div className="text-[10px] sm:text-[11px] text-white/65">
                    {currentIndex + 1} / {total} · {current?.date}
                  </div>
                  <div className="pt-1 text-[13px] sm:text-[15px] font-bold text-white leading-snug line-clamp-2">
                    {current?.caption}
                  </div>
                </motion.div>
              </AnimatePresence>

              {loadError ? (
                <div className="absolute inset-0 z-30 grid place-items-center bg-black/70 p-4 text-center">
                  <p className="text-[13px] text-white/90">{loadError}</p>
                  <Button
                    size="sm"
                    className="mt-3 rounded-2xl pointer-events-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      void transitionTo(currentIndex, true);
                    }}
                  >
                    إعادة المحاولة
                  </Button>
                </div>
              ) : null}

              {!playing && !loadError && !transitioning ? (
                <div className="absolute inset-0 z-20 grid place-items-center bg-black/20 pointer-events-none">
                  <div className="grid place-items-center h-14 w-14 rounded-full bg-primary/90 text-primary-foreground shadow-lg transition-transform duration-300 group-hover/player:scale-110">
                    <Play className="h-6 w-6 ms-0.5" />
                  </div>
                </div>
              ) : null}

              {showcase ? (
                <div className="absolute top-2 start-2 z-20 inline-flex items-center gap-1 rounded-full bg-primary/90 px-2.5 py-1 text-[10px] font-bold text-primary-foreground shadow-lg">
                  <Sparkles className="h-3 w-3" />
                  عرض سينمائي
                </div>
              ) : null}
            </div>

            <div className="pt-3">
              <div className="h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-pink-400 transition-[width] duration-150"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              {duration > 0 ? (
                <div className="pt-1 flex justify-between text-[10px] text-muted-foreground tabular-nums">
                  <span>{formatTime(progress * duration)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              ) : null}
            </div>

            <div className="pt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-10 w-10 rounded-2xl"
                  onClick={() => void transitionTo(currentIndex - 1, playing || showcase)}
                  aria-label="السابق"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  className="h-10 w-10 rounded-2xl"
                  size="icon"
                  onClick={() => void togglePlay()}
                  aria-label={playing ? "إيقاف" : "تشغيل"}
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-10 w-10 rounded-2xl"
                  onClick={() => void transitionTo(currentIndex + 1, playing || showcase)}
                  aria-label="التالي"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-2xl"
                  onClick={() => changeMute(!muted)}
                  aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
              </div>
              <Button
                variant={showcase ? "secondary" : "default"}
                className="rounded-2xl text-[12px] shrink-0"
                onClick={() => (showcase ? stopShowcase() : void startShowcase())}
              >
                <Film className="h-3.5 w-3.5 me-1" />
                {showcase ? "إيقاف العرض" : "عرض كامل"}
              </Button>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 mt-3 px-1 text-[10px] text-muted-foreground justify-center">
              <span>⌨️ المسافة: تشغيل/إيقاف</span>
              <span>•</span>
              <span>الأسهم: تقديم/تأخير/صوت</span>
              <span>•</span>
              <span>M: كتم</span>
              <span>•</span>
              <span>Shift+الأسهم: التنقل بين الفيديوهات</span>
              <span>•</span>
              <span>F: عرض سينمائي</span>
            </div>

            <div className="pt-3 flex flex-wrap gap-1 justify-center">
              {galleryVideos.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => selectVideo(i)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === currentIndex ? "w-5 bg-primary" : "w-1.5 bg-white/25 hover:bg-white/45"
                  )}
                  aria-label={`فيديو ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </GlassCard>
      </motion.div>

      <section>
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-2 px-1 pb-3"
        >
          <Film className="h-4 w-4 text-primary" />
          <div className="font-extrabold text-[14px]">كل اللحظات ({total})</div>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
          {galleryVideos.map((video, index) => (
            <VideoThumb
              key={video.id}
              video={video}
              index={index}
              active={index === currentIndex}
              onSelect={() => selectVideo(index)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function VideoThumb({
  video,
  index,
  active,
  onSelect,
}: {
  video: GalleryVideo;
  index: number;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.92 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ delay: Math.min(index * 0.03, 0.35), duration: 0.45 }}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={cn(
        "group relative aspect-[3/4] overflow-hidden rounded-[16px] sm:rounded-[18px] border text-start w-full",
        "shadow-[0_12px_32px_oklch(0.05_0.02_350/45%)] transition-colors duration-300",
        active ? "border-primary ring-1 ring-primary/40" : "border-white/10 hover:border-primary/35"
      )}
    >
      <video
        src={videoSrc(video.src)}
        muted
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      <div className="absolute inset-0 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity pointer-events-none">
        <div className="grid place-items-center h-10 w-10 rounded-full bg-primary/90 text-primary-foreground shadow-lg">
          <Play className="h-4 w-4 ms-0.5" />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-2 pointer-events-none">
        <div className="text-[9px] text-white/60">{video.date}</div>
        <div className="text-[10px] sm:text-[11px] font-bold text-white line-clamp-2 leading-snug">{video.caption}</div>
      </div>
      <div className="absolute top-1.5 end-1.5 rounded-full bg-black/50 px-1.5 py-0.5 text-[9px] text-white/80 tabular-nums pointer-events-none">
        {String(index + 1).padStart(2, "0")}
      </div>
    </motion.button>
  );
}

function formatTime(seconds: number) {
  const s = Math.floor(seconds || 0);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
