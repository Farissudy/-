/*
Noir Romance / Glassmorphism
- Autoplay gate overlay when browser blocks audio
*/

import { useEffect, useState } from "react";
import { audioEngine } from "@/lib/audioEngine";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/GlassCard";

export function AutoplayGate() {
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const unsub = audioEngine.subscribe((s) => setBlocked(!!s.blocked));
    return () => {
      unsub();
    };
  }, []);

  if (!blocked) return null;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 backdrop-blur-sm px-4">
      <div className="w-full max-w-[430px]">
        <GlassCard>
          <div className="p-5 text-center">
            <div className="text-[18px] font-extrabold">اضغطي لتشغيل الأغنية 🎵</div>
            <div className="pt-2 text-[13px] text-muted-foreground leading-relaxed">
              المتصفح محتاج لمسة واحدة عشان يسمح بالموسيقى.
            </div>
            <div className="pt-4">
              <Button
                className="w-full h-12 rounded-2xl"
                onClick={() => {
                  void audioEngine.play().catch(() => {
                    // blocked again or missing url — keep the gate visible
                  });
                }}
              >
                تشغيل
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
