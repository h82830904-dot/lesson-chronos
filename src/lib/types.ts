export type Grade = 9 | 10 | 11;

export type Subject =
  | "История"
  | "Литература"
  | "Обществознание"
  | "Русский язык"
  | "Иностранный язык"
  | "МХК";

export type LessonStatus = "draft" | "ready" | "completed";

export interface TimelineStage {
  id: string;
  title: string;
  durationMinutes: number;
  description: string;
  teacherTip?: string;
}

export interface Lesson {
  id: string;
  title: string;
  subject: Subject;
  grade: Grade;
  date: string; // YYYY-MM-DD
  timeSlot?: string;
  totalDurationMinutes: number;
  status: LessonStatus;
  goal: string;
  timeline: TimelineStage[];
  teacherNotes: string;
  handouts: string;
  assessmentCriteria: string;
  updatedAt: string;
}

export const SUBJECTS: Subject[] = [
  "История",
  "Литература",
  "Обществознание",
  "Русский язык",
  "Иностранный язык",
  "МХК",
];

export const GRADES: Grade[] = [9, 10, 11];

export const STATUS_LABELS: Record<LessonStatus, string> = {
  draft: "Черновик",
  ready: "Готов",
  completed: "Проведён",
};

export const SUBJECT_ACCENTS: Record<Subject, string> = {
  История: "#9B3B32",
  Литература: "#7B4B3A",
  Обществознание: "#3B5978",
  "Русский язык": "#2F6F4E",
  "Иностранный язык": "#6A4C7C",
  МХК: "#8C6239",
};
