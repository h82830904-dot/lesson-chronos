import { expect, test } from "@playwright/test";

test.describe("Хронограф — Планировщик уроков", () => {
  test("Дашборд, переключение темы и навигация по разделам", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Сегодня и эта неделя" })
    ).toBeVisible();

    // Seed lessons for 9-11 grades should be visible
    await expect(
      page.getByText("Великие реформы Александра II: от замысла к реализации")
    ).toBeVisible();

    // Toggle Dark Mode
    const html = page.locator("html");
    await expect(html).not.toHaveClass(/dark/);
    await page.getByTestId("theme-toggle").click();
    await expect(html).toHaveClass(/dark/);
    await page.getByTestId("theme-toggle").click();
    await expect(html).not.toHaveClass(/dark/);

    // Navigate to Schedule
    await page.getByRole("link", { name: "Расписание", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Расписание уроков" })
    ).toBeVisible();
    await page.getByRole("button", { name: "Месяц" }).click();
    await page.getByRole("button", { name: "Неделя" }).click();

    // Navigate to Library and filter by 11th grade
    await page.getByRole("link", { name: "Библиотека уроков" }).click();
    await expect(
      page.getByRole("heading", { name: "Библиотека уроков" })
    ).toBeVisible();
    await page.getByLabel("Фильтр по классу").selectOption("11");
    await expect(
      page
        .getByTestId("library-lesson-card")
        .filter({
          hasText: "Три мира в романе М. А. Булгакова «Мастер и Маргарита»",
        })
        .first()
    ).toBeVisible();
  });

  test("Редактор урока: хронология, заметки, экспорт и режим проведения урока", async ({
    page,
  }) => {
    await page.goto("/lessons/lesson-hist-10-reforms");

    await expect(page.getByTestId("lesson-title-input")).toHaveValue(
      "Великие реформы Александра II: от замысла к реализации"
    );
    await expect(page.getByTestId("timeline-total-badge")).toContainText(
      "Сумма: 45 / 45 мин"
    );

    // Add a new timeline stage -> total becomes 50 / 45 min
    await page.getByTestId("add-stage-btn").click();
    await expect(page.getByTestId("timeline-total-badge")).toContainText(
      "Сумма: 50 / 45 мин"
    );

    // Edit teacher notes
    const notes = page.getByTestId("teacher-notes-textarea");
    await notes.fill("Обновлённая заметка учителя для 10 класса.");
    await expect(notes).toHaveValue(
      "Обновлённая заметка учителя для 10 класса."
    );

    // Open Export menu
    await page.getByTestId("export-menu-btn").click();
    await expect(page.getByTestId("export-md-download")).toBeVisible();
    await page.keyboard.press("Escape").catch(() => {});

    // Enter Live Lesson mode
    await page.getByTestId("start-live-lesson-btn").click();
    await expect(page).toHaveURL(/\/lessons\/lesson-hist-10-reforms\/live$/);

    const timer = page.getByTestId("live-timer-display");
    await expect(timer).toHaveText("06:00");

    // Start timer and wait 1.5s to verify countdown ticks
    await page.getByTestId("live-timer-toggle").click();
    await page.waitForTimeout(1500);
    await expect(timer).not.toHaveText("06:00");

    // Switch to next stage
    await page.getByTestId("live-next-stage-btn").click();
    await expect(page.getByTestId("live-active-stage-title")).toContainText(
      "Мини-лекция: Манифест 19 февраля 1861 года"
    );
  });

  test("Мастер создания урока с ИИ (Gemini 3.1 Flash Lite SSE поток)", async ({
    page,
  }) => {
    // Mock SSE response from /api/ai/generate
    await page.route("**/api/ai/generate", async (route) => {
      const generatedLesson = {
        goal: "Раскрыть особенности поэтики символизма и акмеизма.",
        timeline: [
          {
            title: "Введение в эпоху Серебряного века",
            durationMinutes: 10,
            description: "Историко-культурный фон начала XX века.",
            teacherTip: "Показать портреты поэтов.",
          },
          {
            title: "Анализ стихотворений Блока и Ахматовой",
            durationMinutes: 25,
            description: "Сравнительный анализ образов и ритмики.",
          },
          {
            title: "Рефлексия и итоги",
            durationMinutes: 10,
            description: "Формулировка выводов для сочинения.",
          },
        ],
        teacherNotes: "Эпиграф: «Серебряный век — эпоха духовного поиска».",
        handouts: "Тексты стихотворений «Незнакомка» и «Сжала руки под тёмной вуалью».",
        assessmentCriteria: "Точность анализа художественных средств.",
      };

      const sseBody =
        `data: ${JSON.stringify({ type: "chunk", text: "{", totalLength: 120 })}\n\n` +
        `data: ${JSON.stringify({ type: "done", lesson: generatedLesson })}\n\n`;

      await route.fulfill({
        status: 200,
        contentType: "text/event-stream; charset=utf-8",
        body: sseBody,
      });
    });

    await page.goto("/");
    await page.getByTestId("open-ai-wizard-btn").click();

    await page
      .getByTestId("ai-topic-input")
      .fill("Серебряный век русской поэзии");
    await page.getByTestId("ai-generate-submit").click();

    // Should redirect to the newly created lesson editor
    await expect(page).toHaveURL(/\/lessons\/lesson-/);
    await expect(page.getByTestId("lesson-title-input")).toHaveValue(
      "Серебряный век русской поэзии"
    );
    await expect(page.getByTestId("timeline-total-badge")).toContainText(
      "Сумма: 45 / 45 мин"
    );
  });
});
