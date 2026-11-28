import { Lesson, STATUS_LABELS } from "./types";

export function lessonToMarkdown(lesson: Lesson): string {
  const lines: string[] = [];
  lines.push(`# ${lesson.title}`);
  lines.push("");
  lines.push(
    `**Предмет:** ${lesson.subject} | **Класс:** ${lesson.grade} | **Длительность:** ${lesson.totalDurationMinutes} мин | **Дата:** ${lesson.date}${lesson.timeSlot ? ` (${lesson.timeSlot})` : ""} | **Статус:** ${STATUS_LABELS[lesson.status]}`
  );
  lines.push("");

  if (lesson.goal) {
    lines.push("## Цель урока");
    lines.push(lesson.goal);
    lines.push("");
  }

  lines.push("## Хронология урока");
  let running = 0;
  lesson.timeline.forEach((stage, idx) => {
    const start = running;
    running += Number(stage.durationMinutes) || 0;
    lines.push(
      `### ${idx + 1}. ${stage.title} (${start}–${running} мин, ${stage.durationMinutes} мин)`
    );
    if (stage.description) {
      lines.push(stage.description);
    }
    if (stage.teacherTip) {
      lines.push(`> **Подсказка:** ${stage.teacherTip}`);
    }
    lines.push("");
  });

  if (lesson.teacherNotes) {
    lines.push("## Заметки учителя");
    lines.push(lesson.teacherNotes);
    lines.push("");
  }

  if (lesson.handouts) {
    lines.push("## Раздаточные материалы");
    lines.push(lesson.handouts);
    lines.push("");
  }

  if (lesson.assessmentCriteria) {
    lines.push("## Критерии оценивания");
    lines.push(lesson.assessmentCriteria);
    lines.push("");
  }

  return lines.join("\n");
}

export function downloadMarkdown(lesson: Lesson): void {
  const md = lessonToMarkdown(lesson);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeName =
    lesson.title
      .toLowerCase()
      .replace(/[^a-zа-яё0-9]+/gi, "-")
      .replace(/^-|-$/g, "") || "lesson-plan";
  a.href = url;
  a.download = `${safeName}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
