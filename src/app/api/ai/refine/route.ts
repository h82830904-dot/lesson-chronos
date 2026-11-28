import { NextRequest } from "next/server";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { lessonContext, targetType, content, instruction } = body;

    let ai;
    try {
      ai = getGeminiClient();
    } catch (err) {
      return Response.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "GEMINI_API_KEY не настроен на сервере.",
        },
        { status: 503 }
      );
    }

    const prompt = `Ты помогаешь учителю гуманитарного профиля (${lessonContext?.subject || "Гуманитарный предмет"}, ${lessonContext?.grade || 10} класс) доработать фрагмент плана урока.
Тема урока: ${lessonContext?.title || "Без названия"}
Цель урока: ${lessonContext?.goal || "Не указана"}
Раздел для доработки: ${targetType}
Текущий текст:
"""
${content || "(пусто)"}
"""
Задача: ${instruction}

Верни только обновлённый готовый текст на русском языке без лишних вступлений и markdown-обёрток.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    return Response.json({ result: (response.text || "").trim() });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error ? err.message : "Ошибка при обращении к Gemini",
      },
      { status: 500 }
    );
  }
}
