"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FilePlus2,
  Play,
  Sparkles,
} from "lucide-react";
import {
  Lesson,
  STATUS_LABELS,
  SUBJECT_ACCENTS,
} from "@/lib/types";
import { createBlankLesson, formatDateISO, loadLessons, useIsClient } from "@/lib/store";
import { AiWizardModal } from "@/components/ai/AiWizardModal";

function getWeekBounds() {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return {
    startISO: formatDateISO(monday),
    endISO: formatDateISO(sunday),
  };
}

function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("ru-RU", {
    weekday: "short",
    day: "numeric",
    month: "long",
  });
}

export function DashboardView() {
  const router = useRouter();
  const mounted = useIsClient();
  const [refreshTick, setRefreshTick] = useState(0);
  const [wizardOpen, setWizardOpen] = useState(false);

  const lessons = mounted ? loadLessons() : [];
  void refreshTick;

  useEffect(() => {
    const openHandler = () => setWizardOpen(true);
    window.addEventListener("open-ai-wizard", openHandler);
    return () => window.removeEventListener("open-ai-wizard", openHandler);
  }, []);

  const todayISO = mounted ? formatDateISO(new Date()) : "";
  const { startISO, endISO } = mounted
    ? getWeekBounds()
    : { startISO: "", endISO: "" };
  const todayLabel = mounted
    ? new Date().toLocaleDateString("ru-RU", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "Сегодня";

  const todayLessons = lessons
    .filter((l) => l.date === todayISO)
    .sort((a, b) => (a.timeSlot || "").localeCompare(b.timeSlot || ""));

  const weekLessons = lessons
    .filter((l) => l.date >= startISO && l.date <= endISO && l.date !== todayISO)
    .sort((a, b) => a.date.localeCompare(b.date));

  const readyCount = lessons.filter((l) => l.status === "ready").length;
  const draftCount = lessons.filter((l) => l.status === "draft").length;

  const handleCreateBlank = () => {
    const lesson = createBlankLesson();
    router.push(`/lessons/${lesson.id}`);
  };

  const handleCreatedWithAi = (lesson: Lesson) => {
    setRefreshTick((t) => t + 1);
    setWizardOpen(false);
    router.push(`/lessons/${lesson.id}`);
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            className="text-xs font-medium uppercase tracking-wider"
            style={{ color: "var(--accent)" }}
          >
            {todayLabel}
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            Сегодня и эта неделя
          </h1>
          <p
            className="mt-1.5 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Хронология уроков, заметки и раздаточные материалы для 9–11 классов.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCreateBlank}
            className="inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors hover:opacity-80 cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
              color: "var(--text-primary)",
            }}
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Пустой урок</span>
          </button>

          <button
            type="button"
            onClick={() => setWizardOpen(true)}
            data-testid="open-ai-wizard-btn"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-xs transition-all hover:opacity-95 cursor-pointer"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-text)",
            }}
          >
            <Sparkles className="h-4 w-4" />
            <span>Создать с ИИ</span>
          </button>
        </div>
      </div>

      {/* Quick stats */}
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          <div
            className="text-xs font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            Уроки сегодня
          </div>
          <div className="font-editorial mt-1 text-2xl font-semibold">
            {mounted ? todayLessons.length : "—"}
          </div>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          <div
            className="text-xs font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            Готовы к проведению
          </div>
          <div
            className="font-editorial mt-1 text-2xl font-semibold"
            style={{ color: "var(--success)" }}
          >
            {mounted ? readyCount : "—"}
          </div>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          <div
            className="text-xs font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            В черновиках
          </div>
          <div
            className="font-editorial mt-1 text-2xl font-semibold"
            style={{ color: "var(--warning)" }}
          >
            {mounted ? draftCount : "—"}
          </div>
        </div>
      </div>

      {/* Today section */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold">На сегодня</h2>
          <Link
            href="/schedule"
            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
            style={{ color: "var(--accent)" }}
          >
            <span>Открыть расписание</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {mounted && todayLessons.length === 0 ? (
          <div
            className="rounded-xl border border-dashed p-8 text-center"
            style={{
              borderColor: "var(--border-color)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              На сегодня уроков не запланировано.
            </p>
            <button
              type="button"
              onClick={() => setWizardOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium hover:underline cursor-pointer"
              style={{ color: "var(--accent)" }}
            >
              <Sparkles className="h-4 w-4" />
              <span>Сгенерировать план на сегодня с Gemini</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {todayLessons.map((lesson) => (
              <LessonRowCard key={lesson.id} lesson={lesson} />
            ))}
          </div>
        )}
      </section>

      {/* This week section */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-editorial text-xl font-semibold">
            Ближайшие на этой неделе
          </h2>
          <Link
            href="/library"
            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
            style={{ color: "var(--accent)" }}
          >
            <span>Вся библиотека</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {mounted && weekLessons.length === 0 ? (
          <div
            className="rounded-xl border p-6 text-sm"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
            }}
          >
            На остальные дни этой недели уроки пока не добавлены.
          </div>
        ) : (
          <div className="space-y-3">
            {weekLessons.map((lesson) => (
              <LessonRowCard key={lesson.id} lesson={lesson} showDate />
            ))}
          </div>
        )}
      </section>

      <AiWizardModal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onCreated={handleCreatedWithAi}
      />
    </div>
  );
}

function LessonRowCard({
  lesson,
  showDate = false,
}: {
  lesson: Lesson;
  showDate?: boolean;
}) {
  const accent = SUBJECT_ACCENTS[lesson.subject] || "var(--accent)";
  const statusStyles =
    lesson.status === "ready"
      ? { bg: "var(--success-soft)", color: "var(--success)" }
      : lesson.status === "completed"
      ? { bg: "var(--bg-subtle)", color: "var(--text-secondary)" }
      : { bg: "var(--warning-soft)", color: "var(--warning)" };

  return (
    <div
      className="group flex flex-col justify-between gap-4 rounded-xl border p-4 transition-all hover:shadow-sm sm:flex-row sm:items-center"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-color)",
      }}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="inline-flex items-center rounded-md px-2 py-0.5 font-medium text-white"
            style={{ backgroundColor: accent }}
          >
            {lesson.subject}
          </span>
          <span
            className="rounded-md px-2 py-0.5 font-mono-time font-medium"
            style={{
              backgroundColor: "var(--bg-subtle)",
              color: "var(--text-primary)",
            }}
          >
            {lesson.grade} класс
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium"
            style={{
              backgroundColor: statusStyles.bg,
              color: statusStyles.color,
            }}
          >
            {lesson.status === "ready" && (
              <CheckCircle2 className="h-3 w-3" />
            )}
            {STATUS_LABELS[lesson.status]}
          </span>
          {showDate && (
            <span
              className="inline-flex items-center gap-1"
              style={{ color: "var(--text-secondary)" }}
            >
              <Calendar className="h-3 w-3" />
              {formatReadableDate(lesson.date)}
            </span>
          )}
          {lesson.timeSlot && (
            <span
              className="inline-flex items-center gap-1 font-mono-time"
              style={{ color: "var(--text-secondary)" }}
            >
              <Clock className="h-3 w-3" />
              {lesson.timeSlot}
            </span>
          )}
        </div>

        <Link
          href={`/lessons/${lesson.id}`}
          className="mt-2 block font-editorial text-lg font-semibold leading-snug hover:underline"
        >
          {lesson.title}
        </Link>

        <p
          className="mt-1 line-clamp-1 text-xs"
          style={{ color: "var(--text-secondary)" }}
        >
          {lesson.timeline.length} этапов хронологии •{" "}
          {lesson.timeline.reduce((acc, s) => acc + s.durationMinutes, 0)} мин
          {lesson.goal ? ` — ${lesson.goal}` : ""}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          href={`/lessons/${lesson.id}/live`}
          className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-80"
          style={{
            borderColor: "var(--border-color)",
            color: "var(--text-primary)",
          }}
        >
          <Play className="h-3.5 w-3.5" />
          <span>Провести</span>
        </Link>
        <Link
          href={`/lessons/${lesson.id}`}
          className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
          style={{
            backgroundColor: "var(--accent-soft)",
            color: "var(--accent)",
          }}
        >
          <span>Открыть</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
