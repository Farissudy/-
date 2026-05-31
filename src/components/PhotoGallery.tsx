/*
Noir Romance / Glassmorphism
- Photo gallery with romantic phrases and cinematic transitions
*/

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GlassCard } from "@/components/GlassCard";
import { galleryPhotos, type GalleryPhoto } from "@/assets/photos/galleryPhotos";
import { APP } from "@/content/appContent";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Heart, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const MONTHS_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

const ENTER_VARIANTS = [
  { opacity: 0, y: 36, rotate: -2, scale: 0.92 },
  { opacity: 0, y: 36, rotate: 2, scale: 0.92 },
  { opacity: 0, x: -28, scale: 0.94 },
  { opacity: 0, x: 28, scale: 0.94 },
  { opacity: 0, y: -20, scale: 1.05 },
  { opacity: 0, scale: 0.85, rotate: 3 },
];

type PhotoGroup = { key: string; label: string; items: GalleryPhoto[] };

function photoSrc(src: string) {
  return `${import.meta.env.BASE_URL}${src.replace(/^\.\//, "")}`;
}

function groupPhotos(photos: GalleryPhoto[]): PhotoGroup[] {
  const sorted = [...photos].sort((a, b) => a.order - b.order);
  const map = new Map<string, GalleryPhoto[]>();
  for (const photo of sorted) {
    const [, month, year] = photo.date.split("/");
    const key = `${year}-${month}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(photo);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, items]) => {
      const [, month, year] = key.split("-");
      return { key, label: `${MONTHS_AR[Number(month) - 1]} ${year}`, items };
    });
}

function spanClass(span: GalleryPhoto["span"]) {
  if (span === "tall") return "row-span-2 min-h-[220px] sm:min-h-[260px] md:min-h-[300px]";
  if (span === "wide") return "col-span-2 aspect-[16/10] sm:aspect-[2/1]";
  return "aspect-[3/4] sm:aspect-[4/5]";
}

function kenBurnsClass(order: number) {
  const styles = ["photo-ken-a", "photo-ken-b", "photo-ken-c", "photo-ken-d"];
  return styles[order % styles.length];
}

export function PhotoGallery() {
  const groups = useMemo(() => groupPhotos(galleryPhotos), []);
  const [active, setActive] = useState<GalleryPhoto | null>(null);

  const activeIndex = useMemo(() => {
    if (!active) return -1;
    return galleryPhotos.findIndex((p) => p.id === active.id);
  }, [active]);

  const showNextPhoto = useCallback(() => {
    if (activeIndex === -1 || galleryPhotos.length === 0) return;
    const nextIndex = (activeIndex + 1) % galleryPhotos.length;
    setActive(galleryPhotos[nextIndex]);
  }, [activeIndex]);

  const showPrevPhoto = useCallback(() => {
    if (activeIndex === -1 || galleryPhotos.length === 0) return;
    const prevIndex = (activeIndex - 1 + galleryPhotos.length) % galleryPhotos.length;
    setActive(galleryPhotos[prevIndex]);
  }, [activeIndex]);

  useEffect(() => {
    if (!active) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        showNextPhoto();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        showPrevPhoto();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [active, showNextPhoto, showPrevPhoto]);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - touchStartY.current;

    if (Math.abs(diffX) > 50 && Math.abs(diffY) < 40) {
      if (diffX < 0) {
        showNextPhoto();
      } else {
        showPrevPhoto();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <>
      <div className="pt-3 grid gap-5 sm:gap-6 md:gap-8">
        {groups.map((group, groupIndex) => (
          <section key={group.key}>
            <motion.div
              initial={{ opacity: 0, x: 20, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2 px-1 pb-2 sm:pb-3"
            >
              <Heart className="h-4 w-4 text-primary fill-primary/40 shrink-0 animate-pulse" />
              <div className="font-extrabold text-[14px] sm:text-[15px] md:text-[16px]">{group.label}</div>
              <div className="text-[10px] sm:text-[11px] text-muted-foreground">({group.items.length})</div>
            </motion.div>

            <div
              className={cn(
                "grid gap-2 sm:gap-3 md:gap-4",
                "grid-cols-2 md:grid-cols-3",
                "auto-rows-[minmax(100px,auto)] sm:auto-rows-[minmax(120px,auto)] md:auto-rows-[minmax(140px,auto)]"
              )}
            >
              {group.items.map((photo, index) => {
                const enter = ENTER_VARIANTS[(photo.order + index) % ENTER_VARIANTS.length];
                return (
                  <motion.button
                    key={photo.id}
                    type="button"
                    initial={enter}
                    whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      duration: 0.6,
                      delay: Math.min(index * 0.035, 0.28),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{
                      y: -6,
                      scale: 1.02,
                      boxShadow: "0 20px 50px oklch(0.72 0.19 12 / 25%)",
                    }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActive(photo)}
                    className={cn(
                      "group relative overflow-hidden rounded-[18px] sm:rounded-[22px]",
                      "border border-white/10 text-start w-full",
                      "shadow-[0_12px_40px_oklch(0.05_0.02_350/40%)]",
                      "transition-[border-color,box-shadow] duration-500",
                      "hover:border-primary/40",
                      spanClass(photo.span)
                    )}
                  >
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,oklch(0.18_0.03_353/60%),oklch(0.14_0.03_353/60%))]" />
                    <motion.img
                      src={photoSrc(photo.src)}
                      alt={photo.caption}
                      loading={groupIndex === 0 && index < 6 ? "eager" : "lazy"}
                      decoding="async"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 320px"
                      className={cn(
                        "absolute inset-0 h-full w-full object-cover",
                        kenBurnsClass(photo.order),
                        "group-hover:scale-110 transition-transform duration-700 ease-out"
                      )}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                    <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_20%,oklch(0.72_0.19_12/20%),transparent_55%)]" />

                    <div className="absolute inset-x-0 bottom-0 p-2 sm:p-3 translate-y-1 group-hover:translate-y-0 transition-transform duration-500">
                      <div className="text-[10px] sm:text-[11px] text-white/70">{photo.date}</div>
                      <div className="pt-0.5 text-[11px] sm:text-[12px] md:text-[13px] font-bold text-white leading-snug line-clamp-3">
                        {photo.caption}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <GlassCard className="mt-4 sm:mt-5">
        <div className="p-3 sm:p-4 text-center">
          <div className="text-[13px] sm:text-[14px] font-extrabold text-primary">{APP.loverTagline}</div>
          <div className="pt-1 text-[12px] sm:text-[13px] text-muted-foreground">
            {galleryPhotos.length} صورة — لحظات من حياتي وأجمل أيامنا
          </div>
        </div>
      </GlassCard>

      <Dialog open={!!active} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent
          showCloseButton={false}
          className="w-[calc(100vw-1rem)] sm:w-full max-w-[min(56rem,calc(100vw-1.5rem))] border-border bg-card/95 p-0 overflow-hidden rounded-[22px] sm:rounded-[26px]"
        >
          <AnimatePresence mode="wait">
            {active ? (
              <motion.div
                key={active.id}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative outline-none"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute top-2 start-2 sm:top-3 sm:start-3 z-10 h-9 w-9 rounded-full bg-black/50 backdrop-blur-sm border-0 text-white hover:bg-black/70"
                  onClick={() => setActive(null)}
                  aria-label="إغلاق"
                >
                  <X className="h-4 w-4" />
                </Button>
                <motion.img
                  initial={{ scale: 1.08, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  src={photoSrc(active.src)}
                  alt={active.caption}
                  className="block w-full max-h-[55vh] sm:max-h-[65vh] md:max-h-[72vh] object-contain bg-black/30 select-none pointer-events-none"
                />
                <div className="p-3 sm:p-4 text-center select-text">
                  <div className="text-[11px] sm:text-[12px] text-muted-foreground">{active.date}</div>
                  <div className="pt-2 text-[15px] sm:text-[17px] font-extrabold leading-relaxed">{active.caption}</div>
                  <div className="hidden sm:block pt-2 text-[10px] text-muted-foreground">
                    💡 استخدم الأسهم للتنقل بين الصور
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </>
  );
}
