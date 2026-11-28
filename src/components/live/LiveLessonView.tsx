"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { Lesson } from "@/lib/types";
import { getLessonById, upsertLesson, useIsClient } from "@/lib/store";

interface LiveLessonViewProps {
  lessonId: string;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function LiveLessonView({ lessonId }: LiveLessonViewProps) {
  const router = useRouter();
  const mounted = useIsClient();
  const lesson: Lesson | null = mounted ? getLessonById(lessonId) ?? null : null;
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [secondsOverride, setSecondsOverride] = useState<number | null>(null);
  const [running, setRunning] = useState(false);

  const defaultStageSeconds =
    (lesson?.timeline[activeStageIdx]?.durationMinutes || 5) * 60;
  const secondsLeft = secondsOverride ?? defaultStageSeconds;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsOverride((prev) => {
        const current = prev ?? defaultStageSeconds;
        if (current <= 1) {
          setRunning(false);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, defaultStageSeconds]);

  if (!lesson) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 text-center">
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Загрузка режима проведения урока...
        </p>
      </div>
    );
  }

  const stages = lesson.timeline;
  const activeStage = stages[activeStageIdx];

  const selectStage = (idx: number) => {
    if (idx < 0 || idx >= stages.length) return;
    setRunning(false);
    setActiveStageIdx(idx);
    setSecondsOverride((stages[idx]?.durationMinutes || 5) * 60);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsOverride((activeStage?.durationMinutes || 5) * 60);
  };

  const handleCompleteLesson = () => {
    upsertLesson({ ...lesson, status: "completed" });
    router.push(`/lessons/${lesson.id}`);
  };

  const totalStageSeconds = (activeStage?.durationMinutes || 1) * 60;
  const stageProgress = Math.min(
    100,
    Math.max(
      0,
      ((totalStageSeconds - secondsLeft) / totalStageSeconds) * 100
    )
  );

  return (
    <div className="min-h-screen px-5 py-6 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Top bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-b pb-4"
          style={{ borderColor: "var(--border-color)" }}
        >
          <div className="flex items-center gap-3">
            <Link
              href={`/lessons/${lesson.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:opacity-80"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>К редактору</span>
            </Link>
            <div>
              <div
                className="text-xs font-medium"
                style={{ color: "var(--accent)" }}
              >
                {lesson.subject} • {lesson.grade} класс
              </div>
              <h1 className="font-editorial text-xl font-semibold leading-tight">
                {lesson.title}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCompleteLesson}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer"
            style={{
              backgroundColor: "var(--success-soft)",
              color: "var(--success)",
            }}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Отметить проведённым</span>
          </button>
        </div>

        {/* Main grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Timer + Chronology list */}
          <div className="space-y-4 lg:col-span-5">
            {/* Timer card */}
            <div
              className="rounded-2xl border p-6 text-center shadow-xs"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
              }}
            >
              <div
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Этап {activeStageIdx + 1} из {stages.length}
              </div>

              <div
                data-testid="live-timer-display"
                className="font-mono-time mt-2 text-5xl font-semibold tracking-tight sm:text-6xl"
                style={{
                  color:
                    secondsLeft === 0 ? "var(--accent)" : "var(--text-primary)",
                }}
              >
                {formatSeconds(secondsLeft)}
              </div>

              {/* Progress bar */}
              <div
                className="mt-4 h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--bg-subtle)" }}
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${stageProgress}%`,
                    backgroundColor: "var(--accent)",
                  }}
                />
              </div>

              <div className="mt-5 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => selectStage(activeStageIdx - 1)}
                  disabled={activeStageIdx === 0}
                  aria-label="Предыдущий этап"
                  className="rounded-lg border p-2.5 disabled:opacity-30 cursor-pointer"
                  style={{ borderColor: "var(--border-color)" }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setRunning((r) => !r)}
                  data-testid="live-timer-toggle"
                  className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium cursor-pointer"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: "var(--accent-text)",
                  }}
                >
                  {running ? (
                    <>
                      <Pause className="h-4 w-4" />
                      <span>Пауза</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span>Старт</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Сбросить таймер"
                  className="rounded-lg border p-2.5 cursor-pointer"
                  style={{ borderColor: "var(--border-color)" }}
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => selectStage(activeStageIdx + 1)}
                  disabled={activeStageIdx >= stages.length - 1}
                  data-testid="live-next-stage-btn"
                  aria-label="Следующий этап"
                  className="rounded-lg border p-2.5 disabled:opacity-30 cursor-pointer"
                  style={{ borderColor: "var(--border-color)" }}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Chronology list */}
            <div className="space-y-2">
              {stages.map((st, idx) => {
                const isActive = idx === activeStageIdx;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => selectStage(idx)}
                    className="flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: isActive
                        ? "var(--accent-soft)"
                        : "var(--bg-surface)",
                      borderColor: isActive
                        ? "var(--accent)"
                        : "var(--border-color)",
                    }}
                  >
                    <div className="min-w-0 pr-3">
                      <div
                        className="text-sm font-semibold"
                        style={{
                          color: isActive
                            ? "var(--accent)"
                            : "var(--text-primary)",
                        }}
                      >
                        {idx + 1}. {st.title}
                      </div>
                    </div>
                    <span
                      className="shrink-0 font-mono-time text-xs font-medium"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {st.durationMinutes} мин
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Stage Details + Teacher Notes + Handouts */}
          <div className="space-y-5 lg:col-span-7">
            {activeStage && (
              <div
                className="rounded-2xl border p-6"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-color)",
                }}
              >
                <div
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--accent)" }}
                >
                  Текущий этап • {activeStage.durationMinutes} мин
                </div>
                <h2
                  data-testid="live-active-stage-title"
                  className="font-editorial mt-1 text-2xl font-semibold"
                >
                  {activeStage.title}
                </h2>
                <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed">
                  {activeStage.description || "Описание этапа не заполнено."}
                </p>

                {activeStage.teacherTip && (
                  <div
                    className="mt-4 flex items-start gap-2.5 rounded-xl p-3.5 text-sm"
                    style={{ backgroundColor: "var(--warning-soft)" }}
                  >
                    <Lightbulb
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: "var(--warning)" }}
                    />
                    <span>{activeStage.teacherTip}</span>
                  </div>
                )}
              </div>
            )}

            {/* Teacher Notes */}
            <div
              className="rounded-2xl border p-6"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
              }}
            >
              <div className="mb-2 flex items-center gap-2">
                <FileText
                  className="h-4 w-4"
                  style={{ color: "var(--accent)" }}
                />
                <h3 className="font-editorial text-lg font-semibold">
                  Заметки учителя
                </h3>
              </div>
              <p
                className="whitespace-pre-wrap text-sm leading-relaxed"
                style={{ color: "var(--text-primary)" }}
              >
                {lesson.teacherNotes || "Заметок пока нет."}
              </p>
            </div>

            {/* Handouts */}
            {lesson.handouts && (
              <div
                className="rounded-2xl border p-6"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-color)",
                }}
              >
                <h3 className="font-editorial mb-2 text-lg font-semibold">
                  Раздатка и вопросы
                </h3>
                <p
                  className="whitespace-pre-wrap text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {lesson.handouts}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
