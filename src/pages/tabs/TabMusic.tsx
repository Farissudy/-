/*
Noir Romance / Glassmorphism
- Music tab: playlist linked to bundled MP3 files
*/

import { useEffect, useMemo, useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { MobileShell } from "@/components/MobileShell";
import { Button } from "@/components/ui/button";
import { APP } from "@/content/appContent";
import { audioEngine, getTrackUrl } from "@/lib/audioEngine";
import { Music2, Pause, Play } from "lucide-react";
import { toast } from "sonner";

export default function TabMusic() {
  const [state, setState] = useState(() => audioEngine.getState());

  useEffect(() => {
    const unsub = audioEngine.subscribe(setState);
    return () => {
      unsub();
    };
  }, []);

  const active = useMemo(() => APP.playlist.find((x) => x.id === state.activeId) ?? APP.playlist[0], [state.activeId]);

  function onPlay(id: string) {
    void audioEngine.play(id).catch(() => {
      toast("المتصفح منع التشغيل التلقائي", { description: "اضغطي تشغيل مرة تانية" });
    });
  }

  return (
    <MobileShell title={APP.names.primary} subtitle="عالمنا الصغير" left={iconBox(<Music2 className="h-5 w-5" />)}>
      <div className="flex items-baseline justify-between">
        <div className="text-[20px] font-extrabold">موسيقى</div>
        <div className="text-[12px] text-muted-foreground">اضغطي على أي أغنية للتشغيل</div>
      </div>

      <GlassCard className="mt-3">
        <div className="p-4">
          <div className="text-[12px] text-muted-foreground">قائمة التشغيل الخلفية</div>
          <div className="pt-1 font-extrabold">{active.title}</div>
          <div className="pt-2 text-[12px] text-muted-foreground leading-relaxed">{APP.musicPlaylistNote}</div>
          <div className="pt-2 text-[12px] font-semibold text-primary">{APP.musicConnectNote}</div>
        </div>
      </GlassCard>

      <div className="pt-4 grid gap-3">
        {APP.playlist.map((t) => {
          const hasUrl = !!getTrackUrl(t);
          const isActive = state.activeId === t.id;
          const isPlaying = isActive && state.playing;
          const isBackground = "isBackground" in t && (t as { isBackground?: boolean }).isBackground;
          return (
            <GlassCard key={t.id} className={isActive ? "ring-1 ring-ring" : ""}>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-extrabold">
                      {t.title}{" "}
                      <span className="text-[12px] text-muted-foreground font-normal">{t.artistHint}</span>
                      {isBackground ? (
                        <span className="ms-1 inline-flex rounded-full bg-primary/15 px-2 py-0.5 text-[10px] text-primary">
                          خلفية
                        </span>
                      ) : null}
                    </div>
                    <div className="pt-1 text-[12px] text-muted-foreground">لحظات مميّزة: {t.moments.join(" — ")}</div>
                    <div className="pt-1 text-[11px] text-muted-foreground">
                      {hasUrl ? "✓ الملف جاهز" : "✗ الملف مش موجود"}
                    </div>
                  </div>
                  <Button
                    variant={isPlaying ? "secondary" : "default"}
                    size="icon"
                    className="h-10 w-10 rounded-2xl"
                    onClick={() => (isPlaying ? audioEngine.pause() : onPlay(t.id))}
                    aria-label="تشغيل"
                    disabled={!hasUrl}
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <GlassCard className="mt-4">
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="font-extrabold min-w-0">
            {state.playing ? `شغّالة: ${active.title}` : state.blocked ? "محتاجة لمسة تشغيل" : "متوقّفة"}
          </div>
          <Button className="rounded-2xl shrink-0" onClick={() => audioEngine.toggle()}>
            {state.playing ? "إيقاف" : "تشغيل"}
          </Button>
        </div>
      </GlassCard>
    </MobileShell>
  );
}

function iconBox(node: React.ReactNode) {
  return (
    <div className="grid place-items-center h-10 w-10 rounded-2xl bg-white/5 border border-border text-primary">
      {node}
    </div>
  );
}
