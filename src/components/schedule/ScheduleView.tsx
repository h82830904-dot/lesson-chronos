"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { SUBJECT_ACCENTS } from "@/lib/types";
import { createBlankLesson, formatDateISO, loadLessons, useIsClient } from "@/lib/store";

type ViewMode = "week" | "month";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function ScheduleView() {
  const router = useRouter();
  const mounted = useIsClient();
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [cursorOverride, setCursorOverride] = useState<Date | null>(null);

  const lessons = mounted ? loadLessons() : [];
  const cursorDate = cursorOverride ?? (mounted ? new Date() : null);

  if (!cursorDate) {
    return (
      <div
        className="mx-auto max-w-6xl px-5 py-8 text-sm sm:px-8"
        style={{ color: "var(--text-secondary)" }}
      >
        Загрузка расписания...
      </div>
    );
  }

  const handleShift = (dir: -1 | 1) => {
    const next = new Date(cursorDate);
    if (viewMode === "week") {
      next.setDate(next.getDate() + dir * 7);
    } else {
      next.setMonth(next.getMonth() + dir);
    }
    setCursorOverride(next);
  };

  const handleCreateOnDate = (dateISO: string) => {
    const lesson = createBlankLesson({ date: dateISO });
    router.push(`/lessons/${lesson.id}`);
  };

  const daysToRender: Date[] = [];
  if (viewMode === "week") {
    const mon = getMonday(cursorDate);
    for (let i = 0; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      daysToRender.push(d);
    }
  } else {
    const firstOfMonth = new Date(
      cursorDate.getFullYear(),
      cursorDate.getMonth(),
      1
    );
    const startGrid = getMonday(firstOfMonth);
    for (let i = 0; i < 35; i++) {
      const d = new Date(startGrid);
      d.setDate(startGrid.getDate() + i);
      daysToRender.push(d);
    }
  }

  const todayISO = formatDateISO(new Date());

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight">
            Расписание уроков
          </h1>
          <p
            className="mt-1 text-sm capitalize"
            style={{ color: "var(--text-secondary)" }}
          >
            {cursorDate.toLocaleDateString("ru-RU", {
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-lg border p-0.5"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className="rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                backgroundColor:
                  viewMode === "week" ? "var(--accent-soft)" : "transparent",
                color:
                  viewMode === "week"
                    ? "var(--accent)"
                    : "var(--text-secondary)",
              }}
            >
              Неделя
            </button>
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className="rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                backgroundColor:
                  viewMode === "month" ? "var(--accent-soft)" : "transparent",
                color:
                  viewMode === "month"
                    ? "var(--accent)"
                    : "var(--text-secondary)",
              }}
            >
              Месяц
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleShift(-1)}
              aria-label="Предыдущий период"
              className="rounded-lg border p-2 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
              }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursorOverride(new Date())}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
              }}
            >
              Сегодня
            </button>
            <button
              type="button"
              onClick={() => handleShift(1)}
              aria-label="Следующий период"
              className="rounded-lg border p-2 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
              }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="mt-6 hidden grid-cols-7 gap-2 md:grid">
        {WEEKDAYS.map((wd) => (
          <div
            key={wd}
            className="px-2 py-1 text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-7">
        {daysToRender.map((day) => {
          const iso = formatDateISO(day);
          const isToday = iso === todayISO;
          const dayLessons = lessons
            .filter((l) => l.date === iso)
            .sort((a, b) =>
              (a.timeSlot || "").localeCompare(b.timeSlot || "")
            );

          return (
            <div
              key={iso}
              className="flex min-h-[130px] flex-col justify-between rounded-xl border p-2.5"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: isToday ? "var(--accent)" : "var(--border-color)",
              }}
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span
                    className="font-mono-time text-xs font-semibold"
                    style={{
                      color: isToday ? "var(--accent)" : "var(--text-secondary)",
                    }}
                  >
                    {day.getDate()}{" "}
                    <span className="md:hidden">
                      {day.toLocaleDateString("ru-RU", { weekday: "short" })}
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={() => handleCreateOnDate(iso)}
                    title="Добавить урок на эту дату"
                    className="rounded p-1 opacity-60 transition-opacity hover:opacity-100 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {dayLessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      href={`/lessons/${lesson.id}`}
                      className="block rounded-lg border-l-2 px-2 py-1.5 text-xs transition-colors hover:opacity-85"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        borderLeftColor:
                          SUBJECT_ACCENTS[lesson.subject] || "var(--accent)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-1 font-mono-time text-[10px]"
                        style={{ color: "var(--text-secondary)" }}>
                        <span>{lesson.timeSlot || "—"}</span>
                        <span>{lesson.grade} кл.</span>
                      </div>
                      <div className="mt-0.5 line-clamp-2 font-medium leading-tight">
                        {lesson.title}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
