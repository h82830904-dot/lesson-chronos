"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FilePlus2, Play, Search } from "lucide-react";
import {
  GRADES,
  Grade,
  Lesson,
  LessonStatus,
  STATUS_LABELS,
  SUBJECTS,
  SUBJECT_ACCENTS,
  Subject,
} from "@/lib/types";
import { createBlankLesson, loadLessons } from "@/lib/store";

function LibraryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialGrade = searchParams.get("grade");

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [query, setQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState<Grade | "all">(
    initialGrade === "9" || initialGrade === "10" || initialGrade === "11"
      ? (Number(initialGrade) as Grade)
      : "all"
  );
  const [subjectFilter, setSubjectFilter] = useState<Subject | "all">("all");
  const [statusFilter, setStatusFilter] = useState<LessonStatus | "all">("all");

  useEffect(() => {
    setLessons(loadLessons());
  }, []);

  useEffect(() => {
    const g = searchParams.get("grade");
    if (g === "9" || g === "10" || g === "11") {
      setGradeFilter(Number(g) as Grade);
    } else if (!g) {
      setGradeFilter("all");
    }
  }, [searchParams]);

  const filtered = lessons.filter((l) => {
    if (gradeFilter !== "all" && l.grade !== gradeFilter) return false;
    if (subjectFilter !== "all" && l.subject !== subjectFilter) return false;
    if (statusFilter !== "all" && l.status !== statusFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      const hit =
        l.title.toLowerCase().includes(q) ||
        l.goal.toLowerCase().includes(q) ||
        l.subject.toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const handleNewLesson = () => {
    const lesson = createBlankLesson({
      grade: gradeFilter === "all" ? 10 : gradeFilter,
      subject: subjectFilter === "all" ? "История" : subjectFilter,
    });
    router.push(`/lessons/${lesson.id}`);
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl font-semibold tracking-tight">
            Библиотека уроков
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Все планы, хронологии и заметки по предметам и 9–11 классам.
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewLesson}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-xs cursor-pointer"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--accent-text)",
          }}
        >
          <FilePlus2 className="h-4 w-4" />
          <span>Новый урок</span>
        </button>
      </div>

      {/* Filters bar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          className="flex flex-1 items-center gap-2 rounded-lg border px-3 py-2"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          <Search
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по теме, цели или предмету..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <select
          aria-label="Фильтр по классу"
          value={gradeFilter}
          onChange={(e) =>
            setGradeFilter(
              e.target.value === "all"
                ? "all"
                : (Number(e.target.value) as Grade)
            )
          }
          className="rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          <option value="all">Все классы (9–11)</option>
          {GRADES.map((g) => (
            <option key={g} value={g}>
              {g} класс
            </option>
          ))}
        </select>

        <select
          aria-label="Фильтр по предмету"
          value={subjectFilter}
          onChange={(e) =>
            setSubjectFilter(e.target.value as Subject | "all")
          }
          className="rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          <option value="all">Все предметы</option>
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Фильтр по статусу"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as LessonStatus | "all")
          }
          className="rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          <option value="all">Любой статус</option>
          {(Object.keys(STATUS_LABELS) as LessonStatus[]).map((st) => (
            <option key={st} value={st}>
              {STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      {/* Results */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div
            className="col-span-full rounded-xl border border-dashed p-10 text-center text-sm"
            style={{
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
            }}
          >
            По выбранным фильтрам уроки не найдены.
          </div>
        ) : (
          filtered.map((lesson) => (
            <div
              key={lesson.id}
              data-testid="library-lesson-card"
              className="flex flex-col justify-between rounded-xl border p-5 transition-all hover:shadow-sm"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
              }}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className="rounded-md px-2 py-0.5 font-medium text-white"
                    style={{
                      backgroundColor:
                        SUBJECT_ACCENTS[lesson.subject] || "var(--accent)",
                    }}
                  >
                    {lesson.subject}
                  </span>
                  <span
                    className="rounded-md px-2 py-0.5 font-mono-time"
                    style={{ backgroundColor: "var(--bg-subtle)" }}
                  >
                    {lesson.grade} класс
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>
                    {STATUS_LABELS[lesson.status]}
                  </span>
                </div>

                <Link
                  href={`/lessons/${lesson.id}`}
                  className="font-editorial mt-3 block text-lg font-semibold leading-snug hover:underline"
                >
                  {lesson.title}
                </Link>

                {lesson.goal && (
                  <p
                    className="mt-1.5 line-clamp-2 text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {lesson.goal}
                  </p>
                )}
              </div>

              <div
                className="mt-4 flex items-center justify-between border-t pt-3 text-xs"
                style={{ borderColor: "var(--border-color)" }}
              >
                <span
                  className="font-mono-time"
                  style={{ color: "var(--text-muted)" }}
                >
                  {lesson.date} • {lesson.timeline.length} этапов
                </span>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/lessons/${lesson.id}/live`}
                    className="inline-flex items-center gap-1 font-medium hover:underline"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <Play className="h-3 w-3" />
                    <span>Провести</span>
                  </Link>
                  <Link
                    href={`/lessons/${lesson.id}`}
                    className="font-medium hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    Редактировать
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function LibraryView() {
  return (
    <Suspense
      fallback={
        <div
          className="mx-auto max-w-5xl px-5 py-8 text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Загрузка библиотеки...
        </div>
      }
    >
      <LibraryContent />
    </Suspense>
  );
}
