/*
Noir Romance / Glassmorphism
- Messages tab with tap-to-reveal cards
*/

import { useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { MobileShell } from "@/components/MobileShell";
import { Mail, Crown, Star } from "lucide-react";
import { cn } from "@/lib/utils";

import { APP } from "@/content/appContent";

const NAMES = APP.names.primary;

const cards = APP.shortMessages.map((m, idx) => {
  const icon = idx % 3 === 0 ? Mail : idx % 3 === 1 ? Star : Crown;
  return { icon, title: "افتحيني", body: m };
});

export default function TabMessages() {
  const [open, setOpen] = useState<Record<number, boolean>>({});

  return (
    <MobileShell title={NAMES} subtitle="عالمنا الصغير" left={iconBox(<Mail className="h-5 w-5" />)}>
      <div className="flex items-baseline justify-between">
        <div className="text-[20px] font-extrabold">رسايل صغيرة</div>
        <div className="text-[12px] text-muted-foreground">اضغطي على أي كارت</div>
      </div>

      <div className="pt-3 flex flex-col gap-3">
        {cards.map((c, i) => {
          const Icon = c.icon;
          const isOpen = !!open[i];
          return (
            <button
              key={i}
              type="button"
              onClick={() => setOpen((s) => ({ ...s, [i]: !s[i] }))}
              className="text-right"
            >
              <GlassCard className={cn("overflow-hidden transition", isOpen && "ring-1 ring-ring")}
              >
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="grid place-items-center h-10 w-10 rounded-2xl bg-white/5 border border-border text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="text-[12px] text-muted-foreground">{isOpen ? "اقفلي" : c.title}</div>
                  </div>

                  <div className={cn("pt-4 text-[15px] leading-relaxed", !isOpen && "opacity-0 h-0 overflow-hidden")}
                  >
                    {c.body}
                  </div>

                  {!isOpen ? (
                    <div className="pt-6 text-center text-[12px] text-muted-foreground">اضغطي عشان تفتحي</div>
                  ) : null}
                </div>
              </GlassCard>
            </button>
          );
        })}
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
