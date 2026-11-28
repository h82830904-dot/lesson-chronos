"use client";

import React, { useState } from "react";
import { Loader2, Sparkles, X } from "lucide-react";
import {
  GRADES,
  Grade,
  Lesson,
  SUBJECTS,
  Subject,
  TimelineStage,
} from "@/lib/types";
import { formatDateISO, upsertLesson } from "@/lib/store";

interface AiWizardModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (lesson: Lesson) => void;
}

const DURATIONS = [40, 45, 80, 90];

export function AiWizardModal({
  open,
  onClose,
  onCreated,
}: AiWizardModalProps) {
  const [subject, setSubject] = useState<Subject>("История");
  const [grade, setGrade] = useState<Grade>(10);
  const [topic, setTopic] = useState("");
  const [goal, setGoal] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:30");

  const [loading, setLoading] = useState(false);
  const [streamChars, setStreamChars] = useState(0);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError("Введите тему урока");
      return;
    }

    setLoading(true);
    setStreamChars(0);
    setError(null);

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          grade,
          topic: topic.trim(),
          goal: goal.trim(),
          durationMinutes,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Ошибка генерации урока");
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error("Поток ответа недоступен");
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let generatedData: {
        goal: string;
        timeline: Array<{
          title: string;
          durationMinutes: number;
          description: string;
          teacherTip?: string;
        }>;
        teacherNotes: string;
        handouts: string;
        assessmentCriteria: string;
      } | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = JSON.parse(line.slice(6));
          if (payload.type === "chunk") {
            setStreamChars(payload.totalLength || 0);
          } else if (payload.type === "done") {
            generatedData = payload.lesson;
          } else if (payload.type === "error") {
            throw new Error(payload.error || "Ошибка стриминга");
          }
        }
      }

      if (!generatedData) {
        throw new Error("Не удалось получить готовый план урока");
      }

      const timeline: TimelineStage[] = (generatedData.timeline || []).map(
        (st, idx) => ({
          id: `st-${Date.now()}-${idx}`,
          title: st.title,
          durationMinutes: Number(st.durationMinutes) || 5,
          description: st.description || "",
          teacherTip: st.teacherTip || "",
        })
      );

      const newLesson: Lesson = {
        id: `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: topic.trim(),
        subject,
        grade,
        date: date || formatDateISO(new Date()),
        timeSlot,
        totalDurationMinutes: durationMinutes,
        status: "ready",
        goal: generatedData.goal || goal.trim(),
        timeline,
        teacherNotes: generatedData.teacherNotes || "",
        handouts: generatedData.handouts || "",
        assessmentCriteria: generatedData.assessmentCriteria || "",
        updatedAt: new Date().toISOString(),
      };

      upsertLesson(newLesson);
      onCreated(newLesson);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось сгенерировать урок"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={() => !loading && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-wizard-title"
        className="w-full max-w-xl rounded-2xl border p-6 shadow-2xl"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-color)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)",
              }}
            >
              <Sparkles className="h-3 w-3" />
              <span>Gemini 3.1 Flash Lite</span>
            </div>
            <h2
              id="ai-wizard-title"
              className="font-editorial mt-2 text-2xl font-semibold"
            >
              Мастер создания урока
            </h2>
            <p
              className="mt-0.5 text-xs"
              style={{ color: "var(--text-secondary)" }}
            >
              Сгенерирует хронологию по минутам, заметки с цитатами, раздатку и
              критерии.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Закрыть мастер"
            className="rounded-lg p-1.5 hover:opacity-70 cursor-pointer disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Предмет</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as Subject)}
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: "var(--bg-page)",
                  borderColor: "var(--border-color)",
                }}
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Класс</label>
              <div className="grid grid-cols-3 gap-2">
                {GRADES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGrade(g)}
                    className="rounded-lg border py-2 font-mono-time text-xs font-semibold transition-colors cursor-pointer"
                    style={{
                      backgroundColor:
                        grade === g ? "var(--accent-soft)" : "var(--bg-page)",
                      borderColor:
                        grade === g ? "var(--accent)" : "var(--border-color)",
                      color:
                        grade === g ? "var(--accent)" : "var(--text-primary)",
                    }}
                  >
                    {g} кл.
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Тема урока *
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Например: Серебряный век русской поэзии: символизм и акмеизм"
              data-testid="ai-topic-input"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: "var(--bg-page)",
                borderColor: "var(--border-color)",
              }}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Цель или методический акцент (необязательно)
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Например: работа со стихотворениями Блока и Ахматовой, подготовка к сочинению"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: "var(--bg-page)",
                borderColor: "var(--border-color)",
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Длительность
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-lg border px-3 py-2 font-mono-time text-sm outline-none"
                style={{
                  backgroundColor: "var(--bg-page)",
                  borderColor: "var(--border-color)",
                }}
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} мин
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Дата</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 font-mono-time text-sm outline-none"
                style={{
                  backgroundColor: "var(--bg-page)",
                  borderColor: "var(--border-color)",
                }}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Время</label>
              <input
                type="time"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 font-mono-time text-sm outline-none"
                style={{
                  backgroundColor: "var(--bg-page)",
                  borderColor: "var(--border-color)",
                }}
              />
            </div>
          </div>

          {error && (
            <div
              data-testid="ai-wizard-error"
              className="rounded-lg border px-3 py-2.5 text-xs"
              style={{
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent)",
                color: "var(--accent)",
              }}
            >
              {error}
            </div>
          )}

          {loading && (
            <div
              className="flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs"
              style={{
                backgroundColor: "var(--bg-page)",
                borderColor: "var(--border-color)",
                color: "var(--text-secondary)",
              }}
            >
              <span className="inline-flex items-center gap-2">
                <Loader2
                  className="h-4 w-4 animate-spin"
                  style={{ color: "var(--accent)" }}
                />
                <span>Gemini 3.1 Flash Lite формирует хронологию и заметки...</span>
              </span>
              <span className="font-mono-time">{streamChars} симв.</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="rounded-lg border px-4 py-2 text-sm font-medium cursor-pointer disabled:opacity-40"
              style={{
                borderColor: "var(--border-color)",
              }}
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              data-testid="ai-generate-submit"
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-xs transition-all hover:opacity-95 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-text)",
              }}
            >
              <Sparkles className="h-4 w-4" />
              <span>{loading ? "Генерация..." : "Сгенерировать план"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
