/*
Noir Romance / Glassmorphism
- Fixed bottom navigation like the video
*/

import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Heart, Home, Image, Mail, Music2, Sparkles, CircleHelp, Film, type LucideIcon } from "lucide-react";

type TabKey = "home" | "promises" | "messages" | "photos" | "videos" | "letter" | "music" | "quiz";

const tabs: Array<{ key: TabKey; label: string; href: string; Icon: LucideIcon }> = [
  { key: "home", label: "البداية", href: "/app/home", Icon: Home },
  { key: "promises", label: "وعودي", href: "/app/promises", Icon: Sparkles },
  { key: "messages", label: "رسايل", href: "/app/messages", Icon: Mail },
  { key: "photos", label: "صورك", href: "/app/photos", Icon: Image },
  { key: "videos", label: "فيديو", href: "/app/videos", Icon: Film },
  { key: "quiz", label: "أسئلة", href: "/app/quiz", Icon: CircleHelp },
  { key: "letter", label: "الرسالة", href: "/app/letter", Icon: Heart },
  { key: "music", label: "موسيقى", href: "/app/music", Icon: Music2 },
];

export function BottomNav() {
  const [loc] = useLocation();

  return (
    <nav className="fixed inset-x-0 bottom-3 z-50">
      <div className="mx-auto w-full max-w-[430px] px-4">
        <div className="rounded-[22px] border border-border bg-[oklch(0.2_0.03_350/70%)] backdrop-blur-xl shadow-[0_25px_70px_oklch(0.05_0.02_350/60%)]">
          <div className="flex gap-0.5 overflow-x-auto p-1.5 scrollbar-none [&::-webkit-scrollbar]:hidden">
            {tabs.map(({ key, label, href, Icon }) => {
              const active = loc === href;
              return (
                <Link key={key} href={href}>
                  <a
                    className={cn(
                      "group flex flex-col items-center justify-center gap-0.5 rounded-[14px] px-2 py-1.5 min-w-[52px] text-[8px] sm:text-[9px] transition shrink-0",
                      active
                        ? "bg-primary text-primary-foreground shadow-[0_10px_25px_oklch(0.72_0.19_12/25%)]"
                        : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    )}
                  >
                    <Icon className={cn("h-4 w-4", active ? "" : "opacity-90")} />
                    <span className="leading-none">{label}</span>
                  </a>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
