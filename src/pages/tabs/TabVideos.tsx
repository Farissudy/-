/*
Noir Romance / Glassmorphism
- Videos tab: ❤MY Heart❤ cinematic set
*/

import { useEffect } from "react";
import { GlassCard } from "@/components/GlassCard";
import { MobileShell } from "@/components/MobileShell";
import { VideoSet } from "@/components/VideoSet";
import { galleryVideos } from "@/assets/videos/galleryVideos";
import { APP } from "@/content/appContent";
import { Film } from "lucide-react";
import { audioEngine } from "@/lib/audioEngine";

const NAMES = APP.names.primary;

export default function TabVideos() {
  useEffect(() => {
    // Hold background music when entering the video page
    audioEngine.holdMusicForVideo();
    return () => {
      // Release/resume background music when leaving the video page
      audioEngine.releaseMusicAfterVideo();
    };
  }, []);
  return (
    <MobileShell title={NAMES} subtitle="عالمنا الصغير" wide left={iconBox(<Film className="h-5 w-5" />)}>
      <div className="text-[20px] font-extrabold">فيديوهاتنا</div>
      <div className="text-[12px] text-muted-foreground">{APP.loverTagline}</div>

      <GlassCard className="mt-3">
        <div className="p-4">
          <div className="font-extrabold">❤ MY Heart ❤</div>
          <div className="pt-1 text-[12px] text-muted-foreground leading-relaxed">
            {galleryVideos.length} فيديو — {APP.videoSetTaglineAr}
          </div>
          <div className="pt-1 text-[11px] text-primary/90 italic">{APP.videoSetTagline}</div>
        </div>
      </GlassCard>

      <VideoSet />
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
