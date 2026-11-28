import { GoogleGenAI, Type } from "@google/genai";

export const GEMINI_MODEL = "gemini-3.1-flash-lite-preview";

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY не задан. Добавьте его в .env.local или в настройки переменных окружения."
    );
  }
  return new GoogleGenAI({ apiKey });
}

export const LESSON_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    goal: {
      type: Type.STRING,
      description: "Чёткая образовательная цель урока для 9-11 класса",
    },
    timeline: {
      type: Type.ARRAY,
      description: "Этапы хронологии урока; сумма durationMinutes должна равняться длительности урока",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          durationMinutes: { type: Type.INTEGER },
          description: { type: Type.STRING },
          teacherTip: { type: Type.STRING },
        },
        required: ["title", "durationMinutes", "description"],
      },
    },
    teacherNotes: {
      type: Type.STRING,
      description:
        "Заметки учителя: 2-3 ключевых тезиса, точные цитаты или исторические/литературные примеры, акценты для дискуссии",
    },
    handouts: {
      type: Type.STRING,
      description:
        "Раздаточные материалы: вопросы к источнику/тексту, мини-кейсы или задания для работы в парах",
    },
    assessmentCriteria: {
      type: Type.STRING,
      description: "Критерии оценивания работы учеников на уроке",
    },
  },
  required: [
    "goal",
    "timeline",
    "teacherNotes",
    "handouts",
    "assessmentCriteria",
  ],
};
