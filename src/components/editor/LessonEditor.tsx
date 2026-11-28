"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Clock,
  FileText,
  Lightbulb,
  Play,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  GRADES,
  Grade,
  Lesson,
  LessonStatus,
  STATUS_LABELS,
  SUBJECTS,
  Subject,
  TimelineStage,
} from "@/lib/types";
import { deleteLesson, getLessonById, upsertLesson, useIsClient } from "@/lib/store";
import { ExportMenu } from "@/components/export/ExportMenu";

interface LessonEditorProps {
  lessonId: string;
}

let stageCounter = 0;
function createStageId(): string {
  stageCounter += 1;
  return `st-custom-${stageCounter}`;
}

export function LessonEditor({ lessonId }: LessonEditorProps) {
  const router = useRouter();
  const mounted = useIsClient();
  const [editedLesson, setEditedLesson] = useState<Lesson | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [refiningId, setRefiningId] = useState<string | null>(null);
  const [refineError, setRefineError] = useState<string | null>(null);

  const initialLesson = mounted ? getLessonById(lessonId) ?? null : null;
  const lesson = editedLesson ?? initialLesson;
  const notFound = mounted && !lesson;

  const updateLesson = (patch: Partial<Lesson>) => {
    const base = editedLesson ?? initialLesson;
    if (!base) return;
    const next = { ...base, ...patch };
    upsertLesson(next);
    setEditedLesson(next);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1500);
  };

  const updateStage = (stageId: string, patch: Partial<TimelineStage>) => {
    if (!lesson) return;
    const nextTimeline = lesson.timeline.map((s) =>
      s.id === stageId ? { ...s, ...patch } : s
    );
    updateLesson({ timeline: nextTimeline });
  };

  const addStage = () => {
    if (!lesson) return;
    const newStage: TimelineStage = {
      id: createStageId(),
      title: "Новый этап урока",
      durationMinutes: 5,
      description: "",
      teacherTip: "",
    };
    updateLesson({ timeline: [...lesson.timeline, newStage] });
  };

  const removeStage = (stageId: string) => {
    if (!lesson) return;
    updateLesson({
      timeline: lesson.timeline.filter((s) => s.id !== stageId),
    });
  };

  const moveStage = (index: number, dir: -1 | 1) => {
    if (!lesson) return;
    const target = index + dir;
    if (target < 0 || target >= lesson.timeline.length) return;
    const next = [...lesson.timeline];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    updateLesson({ timeline: next });
  };

  const handleRefine = async (
    targetType: "stage" | "notes" | "handouts",
    targetId: string,
    content: string,
    instruction: string
  ) => {
    if (!lesson) return;
    setRefiningId(targetId);
    setRefineError(null);
    try {
      const res = await fetch("/api/ai/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonContext: {
            title: lesson.title,
            subject: lesson.subject,
            grade: lesson.grade,
            goal: lesson.goal,
          },
          targetType,
          content,
          instruction,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Ошибка обращения к Gemini API");
      }
      if (targetType === "stage") {
        updateStage(targetId, { description: data.result });
      } else if (targetType === "notes") {
        updateLesson({ teacherNotes: data.result });
      } else if (targetType === "handouts") {
        updateLesson({ handouts: data.result });
      }
    } catch (err) {
      setRefineError(
        err instanceof Error ? err.message : "Не удалось выполнить доработку"
      );
    } finally {
      setRefiningId(null);
    }
  };

  const handleDelete = () => {
    if (!lesson) return;
    deleteLesson(lesson.id);
    router.push("/library");
  };

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="font-editorial text-2xl font-semibold">
          Урок не найден
        </h1>
        <p
          className="mt-2 text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Возможно, он был удалён или ссылка устарела.
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
          style={{ color: "var(--accent)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Вернуться на главную</span>
        </Link>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12 text-sm" style={{ color: "var(--text-secondary)" }}>
        Загрузка плана урока...
      </div>
    );
  }

  const totalScheduledMinutes = lesson.timeline.reduce(
    (sum, s) => sum + (Number(s.durationMinutes) || 0),
    0
  );
  const timeMismatch = totalScheduledMinutes !== lesson.totalDurationMinutes;

  const stageRanges = lesson.timeline.reduce<Array<{ start: number; end: number }>>(
    (acc, st) => {
      const start = acc.length > 0 ? acc[acc.length - 1].end : 0;
      const end = start + (Number(st.durationMinutes) || 0);
      acc.push({ start, end });
      return acc;
    },
    []
  );

  return (
    <div className="mx-auto max-w-4xl px-5 py-6 sm:px-8 lg:py-8 print-clean">
      {/* Top action bar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-80"
          style={{ color: "var(--text-secondary)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Назад</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {savedNotice && (
            <span
              className="inline-flex items-center gap-1 text-xs font-medium"
              style={{ color: "var(--success)" }}
            >
              <Check className="h-3.5 w-3.5" />
              Сохранено
            </span>
          )}

          <ExportMenu lesson={lesson} />

          <Link
            href={`/lessons/${lesson.id}/live`}
            data-testid="start-live-lesson-btn"
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium shadow-xs transition-all hover:opacity-95"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-text)",
            }}
          >
            <Play className="h-4 w-4" />
            <span>Провести урок</span>
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            title="Удалить урок"
            className="rounded-lg border p-2 transition-colors hover:opacity-80 cursor-pointer"
            style={{
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
            }}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {refineError && (
        <div
          className="no-print mb-4 rounded-lg border px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--accent-soft)",
            borderColor: "var(--accent)",
            color: "var(--accent)",
          }}
        >
          {refineError}
        </div>
      )}

      {/* Editorial Document Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <select
            aria-label="Предмет"
            value={lesson.subject}
            onChange={(e) =>
              updateLesson({ subject: e.target.value as Subject })
            }
            className="rounded-md border px-2.5 py-1 font-medium outline-none"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
          >
            {SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>

          <select
            aria-label="Класс"
            value={lesson.grade}
            onChange={(e) =>
              updateLesson({ grade: Number(e.target.value) as Grade })
            }
            className="rounded-md border px-2.5 py-1 font-mono-time font-medium outline-none"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {g} класс
              </option>
            ))}
          </select>

          <select
            aria-label="Статус урока"
            value={lesson.status}
            onChange={(e) =>
              updateLesson({ status: e.target.value as LessonStatus })
            }
            className="rounded-md border px-2.5 py-1 font-medium outline-none"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
          >
            {(Object.keys(STATUS_LABELS) as LessonStatus[]).map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Дата урока"
            value={lesson.date}
            onChange={(e) => updateLesson({ date: e.target.value })}
            className="rounded-md border px-2.5 py-1 font-mono-time outline-none"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
          />

          <input
            type="time"
            aria-label="Время урока"
            value={lesson.timeSlot || "09:30"}
            onChange={(e) => updateLesson({ timeSlot: e.target.value })}
            className="rounded-md border px-2.5 py-1 font-mono-time outline-none"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
          />

          <label className="inline-flex items-center gap-1.5">
            <span style={{ color: "var(--text-secondary)" }}>Длительность:</span>
            <input
              type="number"
              min={10}
              max={120}
              value={lesson.totalDurationMinutes}
              onChange={(e) =>
                updateLesson({
                  totalDurationMinutes: Math.max(10, Number(e.target.value) || 45),
                })
              }
              className="w-16 rounded-md border px-2 py-1 font-mono-time outline-none"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
              }}
            />
            <span style={{ color: "var(--text-secondary)" }}>мин</span>
          </label>
        </div>

        <input
          type="text"
          value={lesson.title}
          onChange={(e) => updateLesson({ title: e.target.value })}
          placeholder="Тема урока..."
          data-testid="lesson-title-input"
          className="font-editorial w-full bg-transparent text-3xl font-semibold tracking-tight outline-none sm:text-4xl"
        />

        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          <div
            className="mb-1 text-xs font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Цель урока
          </div>
          <textarea
            rows={2}
            value={lesson.goal}
            onChange={(e) => updateLesson({ goal: e.target.value })}
            placeholder="Сформулируйте образовательную цель и ключевой вопрос для 9–11 класса..."
            className="w-full resize-none bg-transparent text-sm leading-relaxed outline-none"
          />
        </div>
      </div>

      {/* Block 1: Хронология урока */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Clock className="h-5 w-5" style={{ color: "var(--accent)" }} />
            <h2 className="font-editorial text-2xl font-semibold">
              Хронология урока
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span
              data-testid="timeline-total-badge"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-time text-xs font-medium"
              style={{
                backgroundColor: timeMismatch
                  ? "var(--warning-soft)"
                  : "var(--success-soft)",
                color: timeMismatch ? "var(--warning)" : "var(--success)",
              }}
            >
              {timeMismatch && <AlertTriangle className="h-3.5 w-3.5" />}
              Сумма: {totalScheduledMinutes} / {lesson.totalDurationMinutes} мин
            </span>

            <button
              type="button"
              onClick={addStage}
              data-testid="add-stage-btn"
              className="no-print inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-80 cursor-pointer"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Добавить этап</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {lesson.timeline.map((stage, index) => {
            const { start: startMin, end: endMin } = stageRanges[index];

            return (
              <div
                key={stage.id}
                data-testid={`timeline-stage-${index}`}
                className="rounded-xl border p-4 transition-all"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-color)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-1 items-center gap-3 min-w-[200px]">
                    <span
                      className="shrink-0 rounded-md px-2 py-1 font-mono-time text-xs font-semibold"
                      style={{
                        backgroundColor: "var(--accent-soft)",
                        color: "var(--accent)",
                      }}
                    >
                      {startMin}–{endMin} мин
                    </span>
                    <input
                      type="text"
                      value={stage.title}
                      onChange={(e) =>
                        updateStage(stage.id, { title: e.target.value })
                      }
                      className="w-full bg-transparent text-base font-semibold outline-none"
                      placeholder="Название этапа..."
                    />
                  </div>

                  <div className="no-print flex items-center gap-1.5">
                    <label className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs"
                      style={{ borderColor: "var(--border-color)" }}>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        aria-label={`Длительность этапа ${index + 1}`}
                        value={stage.durationMinutes}
                        onChange={(e) =>
                          updateStage(stage.id, {
                            durationMinutes: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="w-10 bg-transparent text-center font-mono-time outline-none"
                      />
                      <span style={{ color: "var(--text-muted)" }}>мин</span>
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        handleRefine(
                          "stage",
                          stage.id,
                          stage.description,
                          `Углуби и конкретизируй этап «${stage.title}» (${stage.durationMinutes} мин) для ${lesson.grade} класса.`
                        )
                      }
                      disabled={refiningId === stage.id}
                      title="Доработать этап с Gemini"
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:opacity-80 cursor-pointer disabled:opacity-50"
                      style={{
                        backgroundColor: "var(--accent-soft)",
                        color: "var(--accent)",
                      }}
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>
                        {refiningId === stage.id ? "ИИ..." : "ИИ"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => moveStage(index, -1)}
                      disabled={index === 0}
                      aria-label="Переместить вверх"
                      className="rounded p-1 hover:opacity-70 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveStage(index, 1)}
                      disabled={index === lesson.timeline.length - 1}
                      aria-label="Переместить вниз"
                      className="rounded p-1 hover:opacity-70 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeStage(stage.id)}
                      aria-label="Удалить этап"
                      className="rounded p-1 hover:opacity-70 cursor-pointer"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={stage.description}
                  onChange={(e) =>
                    updateStage(stage.id, { description: e.target.value })
                  }
                  placeholder="Ход этапа, вопросы классу, формат работы..."
                  className="mt-3 w-full resize-y bg-transparent text-sm leading-relaxed outline-none"
                  style={{ color: "var(--text-primary)" }}
                />

                <div
                  className="mt-2 flex items-center gap-2 border-t pt-2 text-xs"
                  style={{ borderColor: "var(--border-color)" }}
                >
                  <Lightbulb
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: "var(--warning)" }}
                  />
                  <input
                    type="text"
                    value={stage.teacherTip || ""}
                    onChange={(e) =>
                      updateStage(stage.id, { teacherTip: e.target.value })
                    }
                    placeholder="Подсказка для себя на этом этапе..."
                    className="w-full bg-transparent outline-none"
                    style={{ color: "var(--text-secondary)" }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Block 2: Заметки учителя */}
      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5" style={{ color: "var(--accent)" }} />
            <h2 className="font-editorial text-2xl font-semibold">
              Заметки учителя
            </h2>
          </div>

          <button
            type="button"
            onClick={() =>
              handleRefine(
                "notes",
                "teacher-notes",
                lesson.teacherNotes,
                "Дополни заметки учителя 2–3 яркими цитатами, историческими/литературными фактами и акцентами для старших классов."
              )
            }
            disabled={refiningId === "teacher-notes"}
            className="no-print inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-90 cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {refiningId === "teacher-notes"
                ? "Генерирую..."
                : "Подобрать цитаты и примеры"}
            </span>
          </button>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          <textarea
            rows={5}
            data-testid="teacher-notes-textarea"
            value={lesson.teacherNotes}
            onChange={(e) => updateLesson({ teacherNotes: e.target.value })}
            placeholder="Цитаты, эпиграфы, акценты, на что обратить внимание класса..."
            className="w-full resize-y bg-transparent text-sm leading-relaxed outline-none"
          />
        </div>
      </section>

      {/* Block 3: Раздаточные материалы и Критерии оценивания */}
      <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <h2 className="font-editorial mb-3 text-xl font-semibold">
            Раздаточные материалы
          </h2>
          <div
            className="rounded-xl border p-4"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
          >
            <textarea
              rows={6}
              value={lesson.handouts}
              onChange={(e) => updateLesson({ handouts: e.target.value })}
              placeholder="Тексты источников, таблицы, вопросы для работы в парах..."
              className="w-full resize-y bg-transparent text-sm leading-relaxed outline-none"
            />
          </div>
        </div>

        <div>
          <h2 className="font-editorial mb-3 text-xl font-semibold">
            Критерии оценивания
          </h2>
          <div
            className="rounded-xl border p-4"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-color)",
            }}
          >
            <textarea
              rows={6}
              value={lesson.assessmentCriteria}
              onChange={(e) =>
                updateLesson({ assessmentCriteria: e.target.value })
              }
              placeholder="Критерии выставления оценок, рубрики для эссе и устных ответов..."
              className="w-full resize-y bg-transparent text-sm leading-relaxed outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
