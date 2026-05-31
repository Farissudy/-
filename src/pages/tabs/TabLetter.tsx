/*
Noir Romance / Glassmorphism
- Final letter tab
*/

import { GlassCard } from "@/components/GlassCard";
import { MobileShell } from "@/components/MobileShell";
import { HeartHandshake } from "lucide-react";

import { APP } from "@/content/appContent";

const NAMES = APP.names.primary;

export default function TabLetter() {
  return (
    <MobileShell title={NAMES} subtitle="عالمنا الصغير" left={iconBox(<HeartHandshake className="h-5 w-5" />)}>
      <div className="text-[20px] font-extrabold">الرسالة</div>
      <div className="text-[12px] text-muted-foreground">{APP.loverTagline}</div>

      <GlassCard className="mt-3 overflow-hidden">
        <div className="p-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white/5 px-3 py-1 text-[11px] text-foreground/90">
            👑 {APP.bigLetter.pill}
          </div>

          <div className="pt-3 text-[18px] font-extrabold">{APP.bigLetter.title}</div>
          <div className="pt-1 text-[14px] text-foreground/95">{APP.bigLetter.to}</div>

          <div className="pt-4 text-[15px] leading-[1.95] text-foreground/95">
            {APP.bigLetter.bodyLines.map((l, i) => (
              <div key={i} className="mb-1">{l}</div>
            ))}
            <div className="mt-2 font-extrabold text-primary">{APP.bigLetter.closing}</div>
          </div>

          <div className="pt-4 text-[12px] text-muted-foreground">{APP.bigLetter.signature}</div>
        </div>
      </GlassCard>

      <GlassCard className="mt-3">
        <div className="p-4">
          <div className="text-[12px] text-muted-foreground">أكتر جملة بحب أقولها</div>
          <div className="pt-2 text-[16px] font-extrabold">{APP.favoriteLine}</div>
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
