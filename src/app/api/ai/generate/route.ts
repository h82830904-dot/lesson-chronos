import { NextRequest } from "next/server";
import {
  GEMINI_MODEL,
  getGeminiClient,
  LESSON_RESPONSE_SCHEMA,
} from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      subject = "История",
      grade = 10,
      topic,
      goal = "",
      durationMinutes = 45,
    } = body;

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return Response.json(
        { error: "Укажите тему урока для генерации." },
        { status: 400 }
      );
    }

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

    const prompt = `Ты — опытный методист и учитель-практик гуманитарных дисциплин (9–11 классы).
Составь детальный, живой и практичный план урока по следующим параметрам:
- Предмет: ${subject}
- Класс: ${grade} класс
- Тема урока: ${topic}
- Пожелание/акцент учителя: ${goal || "Сбалансированный урок с дискуссией и работой с источником/текстом"}
- Общая длительность: ${durationMinutes} минут

Требования:
1. Хронология урока (timeline): разбей урок на 4–6 логических этапов. Сумма durationMinutes всех этапов ДОЛЖНА точно равняться ${durationMinutes}.
2. Для каждого этапа укажи конкретный ход работы, вопросы классу и краткую подсказку teacherTip.
3. В teacherNotes приведи реальные цитаты, эпиграф или ключевые факты/примеры, на которые учитель сможет опереться во время урока.
4. В handouts дай готовые вопросы к тексту/источнику или задания для парной работы.
5. В assessmentCriteria дай понятные критерии оценивания для ${grade} класса.
Пиши на грамотном русском языке.`;

    const stream = await ai.models.generateContentStream({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: LESSON_RESPONSE_SCHEMA,
      },
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        let fullText = "";
        try {
          for await (const chunk of stream) {
            const text = chunk.text || "";
            if (text) {
              fullText += text;
              const event = `data: ${JSON.stringify({
                type: "chunk",
                text,
                totalLength: fullText.length,
              })}\n\n`;
              controller.enqueue(encoder.encode(event));
            }
          }

          const parsed = JSON.parse(fullText);
          const doneEvent = `data: ${JSON.stringify({
            type: "done",
            lesson: parsed,
          })}\n\n`;
          controller.enqueue(encoder.encode(doneEvent));
          controller.close();
        } catch (err) {
          const errorEvent = `data: ${JSON.stringify({
            type: "error",
            error:
              err instanceof Error
                ? err.message
                : "Ошибка при генерации плана урока",
          })}\n\n`;
          controller.enqueue(encoder.encode(errorEvent));
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error ? err.message : "Внутренняя ошибка сервера",
      },
      { status: 500 }
    );
  }
}
