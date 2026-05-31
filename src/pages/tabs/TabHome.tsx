/*
Noir Romance / Glassmorphism
- Home tab: intro card + date + music hint + love counter
*/

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/GlassCard";
import { MobileShell } from "@/components/MobileShell";
import { Pause, Play, Heart } from "lucide-react";
import { getLoveCounterParts, parseDate_ddmmyyyy } from "@/lib/loveCounter";
import { APP } from "@/content/appContent";
import { Timeline } from "@/components/Timeline";
import { audioEngine } from "@/lib/audioEngine";

const NAMES = APP.names.primary;
const START_DATE_STR = APP.startLoveDate;
const BACKGROUND_TRACK = APP.playlist.find((x) => "isBackground" in x && (x as { isBackground?: boolean }).isBackground);

export default function TabHome() {
  const startDate = useMemo(() => parseDate_ddmmyyyy(START_DATE_STR) ?? new Date(2024, 9, 24), []);
  const [now, setNow] = useState(() => new Date());
  const [musicState, setMusicState] = useState(() => audioEngine.getState());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const unsub = audioEngine.subscribe(setMusicState);
    return () => {
      unsub();
    };
  }, []);

  const t = getLoveCounterParts(startDate, now);

  function toggleMusic() {
    audioEngine.toggle();
  }

  return (
    <MobileShell
      title={NAMES}
      subtitle="عالمنا الصغير"
      left={
        <div className="grid place-items-center h-10 w-10 rounded-2xl bg-white/5 border border-border">
          <Heart className="h-5 w-5 text-primary" />
        </div>
      }
      right={
        <Button
          variant="secondary"
          size="icon"
          className="h-10 w-10 rounded-2xl"
          onClick={toggleMusic}
          aria-label="تشغيل الموسيقى"
        >
          {musicState.playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
      }
    >
      <GlassCard className="overflow-hidden">
        <div className="p-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white/5 px-3 py-1 text-[11px] text-foreground/90">
            <span>👑</span>
            ملكة قلبي
          </div>
          <h2 className="pt-3 text-[28px] font-extrabold leading-tight">
            كل لحظة معاكي
            <br />
            ليها مكان هنا
          </h2>
          <p className="pt-3 text-[13px] leading-relaxed text-muted-foreground">
            دي مش صفحة وخلاص، دي هدية صغيرة فيها عدادنا، وعودي، رسايلي، صورك، فيديوهاتك، وآخر كلام من قلبي.
          </p>
        </div>
      </GlassCard>

      <div className="pt-4 grid grid-cols-2 gap-3">
        <GlassCard>
          <div className="p-4">
            <div className="text-[12px] text-muted-foreground">من {START_DATE_STR}</div>
            <div className="pt-1 font-bold">بداية الحكاية</div>
            <div className="pt-2 text-[12px] text-muted-foreground">اللي بتكبر كل يوم</div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="p-4">
            <div className="text-[12px] text-muted-foreground">الأغنية اللي بتوصفنا</div>
            <div className="pt-1 font-bold">{BACKGROUND_TRACK?.title ?? "نور عيني"}</div>
            <div className="pt-2 text-[12px] text-muted-foreground">
              {musicState.playing ? "شغّالة دلوقتي 🎵" : "اضغطي على زر التشغيل فوق"}
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="pt-4">
        <div className="text-[12px] text-muted-foreground px-1">منذ أن بدأت القصة</div>
        <div className="pt-2 grid grid-cols-3 gap-3">
          <CounterTile label="سنة" value={t.years} />
          <CounterTile label="شهر" value={t.months} />
          <CounterTile label="يوم" value={t.days} />
          <CounterTile label="ساعة" value={t.hours} />
          <CounterTile label="دقيقة" value={t.minutes} />
          <CounterTile label="ثانية" value={t.seconds} />
        </div>
      </div>

      <GlassCard className="mt-4">
        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <div className="font-bold">{BACKGROUND_TRACK?.title ?? "نور عيني"}</div>
            <div className="text-[12px] text-muted-foreground">
              {musicState.blocked
                ? "اضغطي تشغيل عشان المتصفح يسمح بالموسيقى"
                : musicState.playing
                  ? "الموسيقى شغّالة في الخلفية"
                  : "اضغطي على القلب فوق عشان الموسيقى"}
            </div>
          </div>
          <Button onClick={toggleMusic} className="h-11 rounded-2xl px-4">
            {musicState.playing ? "إيقاف" : "تشغيل"}
          </Button>
        </div>
      </GlassCard>

      <Timeline items={APP.storyTimeline as any} />
    </MobileShell>
  );
}

function CounterTile({ label, value }: { label: string; value: number }) {
  return (
    <GlassCard className="">
      <div className="p-4 text-center">
        <div className="text-[26px] font-extrabold tabular-nums">{String(value).padStart(2, "0")}</div>
        <div className="text-[12px] text-muted-foreground">{label}</div>
      </div>
    </GlassCard>
  );
}
