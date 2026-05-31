/*
Noir Romance / Glassmorphism
- Love quiz game for Gharam
*/

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/GlassCard";
import { MobileShell } from "@/components/MobileShell";
import { HeartProgress } from "@/components/HeartProgress";
import { APP } from "@/content/appContent";
import {
  LOVE_QUIZ_COMPLETE_MESSAGE,
  LOVE_QUIZ_TITLE,
  loveQuizQuestions,
} from "@/content/loveQuiz";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const STORAGE_KEY = "heartlink.quiz.answers.v1";
const LOVE_NOTE_KEY = "heartlink.quiz.loveNote.v1";

function loadAnswers(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    return {};
  }
}

function saveAnswers(answers: Record<string, string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
}

function saveLoveNote(note: string) {
  localStorage.setItem(LOVE_NOTE_KEY, note);
}

function loadLoveNote(): string {
  try {
    return localStorage.getItem(LOVE_NOTE_KEY) ?? "";
  } catch {
    return "";
  }
}

export default function TabQuiz() {
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    typeof window === "undefined" ? {} : loadAnswers()
  );
  const [loveNote, setLoveNote] = useState(() => (typeof window === "undefined" ? "" : loadLoveNote()));
  const [noteSubmitted, setNoteSubmitted] = useState(() => {
    if (typeof window === "undefined") return false;
    return !!loadLoveNote().trim();
  });
  const [currentIndex, setCurrentIndex] = useState(0);

  const total = loveQuizQuestions.length;
  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const progress = (answeredCount / total) * 100;
  const isComplete = answeredCount >= total;
  const current = loveQuizQuestions[currentIndex];

  function pick(optionId: string) {
    const next = { ...answers, [current.id]: optionId };
    setAnswers(next);
    saveAnswers(next);
    if (currentIndex < total - 1) {
      setTimeout(() => setCurrentIndex((i) => i + 1), 280);
    }
  }

  function submitLoveNote() {
    const trimmed = loveNote.trim();
    if (!trimmed) return;
    saveLoveNote(trimmed);
    setNoteSubmitted(true);
  }

  return (
    <MobileShell title={APP.names.primary} subtitle="عالمنا الصغير" left={iconBox(<Sparkles className="h-5 w-5" />)}>
      <div className="text-[20px] font-extrabold">لعبة الأسئلة</div>
      <div className="text-[12px] text-muted-foreground">{LOVE_QUIZ_TITLE}</div>

      <GlassCard className="mt-3">
        <div className="p-4 text-center">
          <HeartProgress progress={progress} />
          <div className="pt-3 text-[12px] text-muted-foreground">
            {isComplete
              ? "القلب اكتمل… كل إجاباتك وصلت لقلبي ❤️"
              : `${answeredCount} من ${total} — كل إجابة بتقرب القلب من الاكتمال`}
          </div>
        </div>
      </GlassCard>

      <AnimatePresence mode="wait">
        {isComplete ? (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <GlassCard className="mt-4 overflow-hidden ring-1 ring-primary/30">
              <div className="p-5 text-center">
                <div className="text-[22px] font-extrabold text-primary">{LOVE_QUIZ_COMPLETE_MESSAGE.title}</div>
                {noteSubmitted ? (
                  <div className="pt-5 relative mx-auto max-w-[280px]">
                    <div className="absolute inset-0 -z-10 mx-auto w-[220px] h-[200px] rounded-[50%] bg-primary/10 blur-2xl" />
                    <div className="relative mx-auto w-[240px] min-h-[200px] rounded-[40px] border border-primary/35 bg-gradient-to-b from-primary/20 via-primary/10 to-transparent p-6 shadow-[0_20px_50px_oklch(0.72_0.19_12/20%)] [clip-path:polygon(50%_0%,100%_35%,82%_100%,18%_100%,0%_35%)] flex items-center justify-center">
                      <div className="text-[14px] leading-relaxed text-foreground/95 whitespace-pre-wrap">{loveNote.trim()}</div>
                    </div>
                    <div className="pt-4 text-[12px] text-muted-foreground">{LOVE_QUIZ_COMPLETE_MESSAGE.savedHint}</div>
                    <div className="pt-1 text-[13px] font-semibold text-primary">— غرام 💕</div>
                  </div>
                ) : (
                  <div className="pt-4 text-start">
                    <div className="text-[13px] text-muted-foreground leading-relaxed">{LOVE_QUIZ_COMPLETE_MESSAGE.prompt}</div>
                    <Textarea
                      value={loveNote}
                      onChange={(e) => setLoveNote(e.target.value)}
                      placeholder={LOVE_QUIZ_COMPLETE_MESSAGE.placeholder}
                      className="mt-3 min-h-[120px] rounded-2xl border-border bg-white/5 text-[14px] leading-relaxed resize-none"
                    />
                    <Button
                      className="mt-3 w-full rounded-2xl"
                      onClick={submitLoveNote}
                      disabled={!loveNote.trim()}
                    >
                      {LOVE_QUIZ_COMPLETE_MESSAGE.submitLabel}
                    </Button>
                  </div>
                )}
              </div>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.35 }}
          >
            <GlassCard className="mt-4">
              <div className="p-4">
                <div className="text-[11px] text-muted-foreground">
                  سؤال {currentIndex + 1} / {total}
                </div>
                <div className="pt-2 text-[16px] font-extrabold leading-relaxed">{current.question}</div>
                <div className="pt-4 grid gap-2">
                  {current.options.map((opt) => {
                    const selected = answers[current.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => pick(opt.id)}
                        className={cn(
                          "rounded-2xl border px-3 py-3 text-start text-[13px] leading-relaxed transition",
                          selected
                            ? "border-primary bg-primary/15 text-foreground"
                            : "border-border bg-white/5 hover:bg-white/10 text-foreground/90"
                        )}
                      >
                        {opt.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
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
