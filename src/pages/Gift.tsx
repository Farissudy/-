/*
Noir Romance / Glassmorphism
- Gift landing page: "افتحي الهدية" like the video
*/

import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/GlassCard";
import { Gift } from "lucide-react";
import { Link } from "wouter";

export default function GiftPage() {

  return (
    <div className="min-h-screen px-4 py-10">
      <style>{`
        .drop-shadow { filter: drop-shadow(0 12px 24px oklch(0.72 0.19 12 / .22)); }
      `}</style>
      <div className="mx-auto w-full max-w-[430px]">
        <div className="flex flex-col items-center text-center gap-6 pt-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white/5 px-4 py-2 text-[12px] text-foreground/90">
            <span className="opacity-90">★</span>
            هدية معمولة مخصوص
          </div>

          <h1 className="text-[44px] leading-[1.05] font-extrabold tracking-tight">
            لفارس & غرام
          </h1>

          <p className="text-muted-foreground text-[14px] leading-relaxed max-w-[34ch]">
            افتحي الهدية وشوفي حكايتنا متقسمة كأنها تطبيق صغير معمول ليكي بس.
          </p>

          <div className="text-[13px] text-foreground/85">
            <span className="text-primary font-bold">فارقوسة</span> × <span className="text-primary font-bold">غراميتو</span>
          </div>

          <GlassCard className="w-full overflow-hidden">
            <div className="p-8">
              <div className="mx-auto grid place-items-center h-[180px] w-[180px] rounded-[36px] bg-[radial-gradient(circle_at_30%_30%,oklch(0.74_0.18_12/55%),transparent_55%),radial-gradient(circle_at_70%_70%,oklch(0.82_0.13_84/35%),transparent_60%),linear-gradient(180deg,oklch(0.3_0.04_350/40%),oklch(0.18_0.03_353/40%))] border border-border shadow-[0_25px_60px_oklch(0.06_0.02_350/60%)]">
                <Gift className="h-16 w-16 text-primary drop-shadow" />
              </div>

              <div className="pt-6">
                <Link href="/app/home">
                  <Button className="w-full h-12 rounded-2xl text-[16px] font-bold">
                    افتحي الهدية
                  </Button>
                </Link>
                <div className="pt-3 text-[12px] text-muted-foreground">
                  * التصميم موبايل-فرست زي الفيديو
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
