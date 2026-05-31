/*
Noir Romance / Glassmorphism
- Promises tab
*/

import { GlassCard } from "@/components/GlassCard";
import { MobileShell } from "@/components/MobileShell";
import { Sparkles } from "lucide-react";
import { APP } from "@/content/appContent";

const NAMES = APP.names.primary;

const promises = APP.promises;

export default function TabPromises() {
  return (
    <MobileShell title={NAMES} subtitle="عالمنا الصغير" left={iconBox(<Sparkles className="h-5 w-5" />)}>
      <div className="pb-2">
        <div className="text-[20px] font-extrabold">وعودي ليكي</div>
        <div className="text-[12px] text-muted-foreground">مش كلام… ده عهد</div>
      </div>

      <div className="pt-3 flex flex-col gap-3">
        {promises.map((p, i) => (
          <GlassCard key={i}>
            <div className="p-4 flex items-start gap-3">
              <div className="grid place-items-center h-10 w-10 rounded-2xl bg-white/5 border border-border text-[16px] text-primary">
                {p.icon}
              </div>
              <div>
                <div className="font-extrabold">{p.title}</div>
                <div className="pt-1 text-[13px] text-muted-foreground leading-relaxed">{p.body}</div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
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
