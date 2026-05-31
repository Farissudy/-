/*
Noir Romance / Glassmorphism
- App shell for tabs pages with swipe & keyboard navigation
*/

import { BottomNav } from "@/components/BottomNav";
import { useLocation } from "wouter";
import { useEffect, useRef } from "react";

const TABS = [
  "/app/home",
  "/app/promises",
  "/app/messages",
  "/app/photos",
  "/app/videos",
  "/app/quiz",
  "/app/letter",
  "/app/music",
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [loc, setLocation] = useLocation();
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in text inputs/fields
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === "input" || activeTag === "textarea" || activeTag === "select") {
        return;
      }

      // Ignore if we are on the video player page (where left/right keys are used for seeking)
      if (loc === "/app/videos") {
        return;
      }

      const currentIndex = TABS.indexOf(loc);
      if (currentIndex === -1) return;

      if (e.key === "ArrowLeft") {
        // ArrowLeft visually moves left -> next tab (index + 1) in RTL
        e.preventDefault();
        const nextIndex = (currentIndex + 1) % TABS.length;
        setLocation(TABS[nextIndex]);
      } else if (e.key === "ArrowRight") {
        // ArrowRight visually moves right -> prev tab (index - 1) in RTL
        e.preventDefault();
        const prevIndex = (currentIndex - 1 + TABS.length) % TABS.length;
        setLocation(TABS[prevIndex]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [loc, setLocation]);

  const handleTouchStart = (e: React.TouchEvent) => {
    // Avoid swipe navigation if user is touching interactive areas that scroll horizontally
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, textarea, select, [role='slider'], .no-swipe")) {
      return;
    }
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;

    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - touchStartY.current;

    // Swipe threshold: horizontal distance > 60px, vertical distance < 45px (to avoid scrolling conflicts)
    if (Math.abs(diffX) > 60 && Math.abs(diffY) < 45) {
      const currentIndex = TABS.indexOf(loc);
      if (currentIndex !== -1) {
        if (diffX < 0) {
          // Swipe Left -> finger moves right to left -> Next tab
          const nextIndex = (currentIndex + 1) % TABS.length;
          setLocation(TABS[nextIndex]);
        } else {
          // Swipe Right -> finger moves left to right -> Previous tab
          const prevIndex = (currentIndex - 1 + TABS.length) % TABS.length;
          setLocation(TABS[prevIndex]);
        }
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <div
      className="min-h-screen"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {children}
      <BottomNav />
    </div>
  );
}
