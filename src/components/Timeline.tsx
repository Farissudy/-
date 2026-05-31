/*
Noir Romance / Glassmorphism
- A story/timeline card list used in Home tab
*/

import { GlassCard } from "@/components/GlassCard";

export function Timeline({
  items,
}: {
  items: Array<{ date: string; subtitle: string; body: string }>;
}) {
  return (
    <div className="pt-4">
      <div className="text-[12px] text-muted-foreground px-1">حكايتنا</div>
      <div className="pt-2 flex flex-col gap-3">
        {items.map((it, i) => (
          <GlassCard key={i}>
            <div className="p-4">
              <div className="flex items-baseline justify-between gap-3">
                <div className="font-extrabold">{it.subtitle}</div>
                <div className="text-[12px] text-muted-foreground tabular-nums">{it.date}</div>
              </div>
              <div className="pt-2 text-[13px] leading-relaxed text-muted-foreground">{it.body}</div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
