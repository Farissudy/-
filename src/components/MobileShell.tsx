/*
Noir Romance / Glassmorphism
- Mobile-first shell, responsive on tablet/desktop
*/

import { cn } from "@/lib/utils";

export function MobileShell({
  title,
  subtitle,
  right,
  left,
  children,
  bottomPad = true,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  left?: React.ReactNode;
  children: React.ReactNode;
  bottomPad?: boolean;
  wide?: boolean;
}) {
  return (
    <div className="min-h-screen w-full px-3 py-4 sm:px-4 md:px-6">
      <div
        className={cn(
          "mx-auto w-full",
          wide ? "max-w-[430px] sm:max-w-2xl md:max-w-4xl lg:max-w-5xl" : "max-w-[430px] sm:max-w-lg md:max-w-xl"
        )}
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {left}
            <div className="min-w-0">
              <div className="text-[17px] sm:text-[18px] md:text-[20px] font-extrabold tracking-tight truncate">
                {title}
              </div>
              {subtitle ? (
                <div className="text-[11px] sm:text-[12px] text-muted-foreground -mt-0.5 truncate">{subtitle}</div>
              ) : null}
            </div>
          </div>
          <div className="shrink-0">{right}</div>
        </header>

        <main className={cn("pt-4", bottomPad && "pb-24")}>{children}</main>
      </div>
    </div>
  );
}
