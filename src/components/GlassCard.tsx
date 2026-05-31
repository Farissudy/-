/*
Noir Romance / Glassmorphism
- Reusable glass card styles
*/

import { cn } from "@/lib/utils";

export function GlassCard({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-[26px] border border-border bg-card/60 backdrop-blur-xl",
        "shadow-[0_30px_80px_oklch(0.05_0.02_350/55%)]",
        className
      )}
    >
      {children}
    </section>
  );
}
