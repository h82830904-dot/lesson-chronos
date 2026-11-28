# SPEC: Техническая спецификация «Хронограф»

## 1. Технологический стек
- **Фреймворк:** Next.js 15+ (App Router, TypeScript)
- **Стилизация:** Tailwind CSS v4 + CSS-переменные для Light/Dark тем и редакционной типографики
- **Шрифты (`next/font/google`):**
  - Заголовки: `Newsreader` (serif)
  - Интерфейс и текст: `Inter` (sans-serif)
  - Тайминги и счётчики: `JetBrains Mono` (mono)
- **Иконки:** `lucide-react`
- **ИИ-интеграция:** `@google/genai` (официальный Google Gen AI SDK), модель **`gemini-3.1-flash-lite-preview`**
- **Тестирование и качество:**
  - ESLint + TypeScript (`tsc --noEmit`)
  - Playwright (`@playwright/test`) для сквозных E2E-тестов
- **Деплой:** GitHub (через `gh` CLI) + Netlify (через `netlify` CLI)

---

## 2. Архитектура и структура файлов
```text
src/
├── app/
│   ├── layout.tsx              # Подключение шрифтов, ThemeProvider, SidebarLayout
│   ├── page.tsx                # Дашборд «Сегодня и эта неделя»
│   ├── schedule/page.tsx       # Календарь-расписание (Неделя / Месяц)
│   ├── library/page.tsx        # Библиотека уроков (фильтры 9–11 кл., предметы, поиск)
│   ├── lessons/[id]/page.tsx   # Вертикальный блочный редактор урока
│   ├── lessons/[id]/live/page.tsx # Режим «Проведение урока» (живой таймер + заметки)
│   ├── api/ai/generate/route.ts   # API-роут стриминга генерации урока (Gemini 3.1 Flash Lite)
│   └── api/ai/refine/route.ts     # API-роут точечной доработки этапа/блока
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx         # Левый сайдбар + мобильный drawer + переключатель темы
│   │   └── ThemeProvider.tsx   # Управление light/dark темой
│   ├── dashboard/
│   │   └── DashboardView.tsx   # Карточки «Сегодня и эта неделя», CTA «Создать с ИИ»
│   ├── ai/
│   │   └── AiWizardModal.tsx   # Мастер создания урока с ИИ (стриминг прогресса)
│   ├── editor/
│   │   ├── LessonEditor.tsx    # Вертикальный блочный редактор
│   │   ├── TimelineBlock.tsx   # Блок хронологии (этапы, минуты, перестановка, ИИ-доработка)
│   │   ├── NotesBlock.tsx      # Блок заметок учителя
│   │   └── MaterialsBlock.tsx  # Блок раздаточных материалов и критериев оценивания
│   ├── schedule/
│   │   └── ScheduleView.tsx    # Вид «Неделя» и «Месяц»
│   ├── library/
│   │   └── LibraryView.tsx     # Поиск и фильтрация уроков
│   ├── live/
│   │   └── LiveLessonView.tsx  # Таймер урока, текущий этап, заметки
│   └── export/
│       └── ExportMenu.tsx      # Экспорт в PDF (печать) и Markdown
├── lib/
│   ├── types.ts                # Типы Lesson, TimelineStage, Subject, Grade, LessonStatus
│   ├── store.ts                # Работа с localStorage + начальные демо-уроки (9–11 кл.)
│   ├── export.ts               # Генератор Markdown и помощники печати
│   └── gemini.ts               # Конфигурация и промпты для Gemini 3.1 Flash Lite
└── tests/
    └── e2e/
        └── planner.spec.ts     # Playwright E2E тесты
```

---

## 3. Модель данных (`src/lib/types.ts`)
```ts
export type Grade = 9 | 10 | 11;

export type Subject =
  | 'История'
  | 'Литература'
  | 'Обществознание'
  | 'Русский язык'
  | 'Иностранный язык'
  | 'МХК';

export type LessonStatus = 'draft' | 'ready' | 'completed';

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
  timeSlot?: string; // Например, "09:30"
  totalDurationMinutes: number; // По умолчанию 45
  status: LessonStatus;
  goal: string;
  timeline: TimelineStage[];
  teacherNotes: string;
  handouts: string;
  assessmentCriteria: string;
  updatedAt: string;
}
```

---

## 4. Спецификация API (Gemini 3.1 Flash Lite)

### 4.1. `POST /api/ai/generate`
- **Модель:** `gemini-3.1-flash-lite-preview` (через `@google/genai`, переменная окружения `GEMINI_API_KEY`).
- **Вход:** `{ subject, grade, topic, goal, durationMinutes }`
- **Поведение:**
  - Использует `ai.models.generateContentStream(...)` с системной инструкцией для гуманитарного учителя 9–11 классов.
  - Запрашивает структурированный JSON (`responseMimeType: "application/json"`), чтобы гарантировать валидные этапы хронологии (сумма минут = `durationMinutes`), заметки учителя (с цитатами/примерами), раздаточные материалы и критерии оценивания.
  - Стримит чанки на клиент (Server-Sent Events / ReadableStream), чтобы UI отображал живой прогресс генерации.
  - Если `GEMINI_API_KEY` не задан в окружении, возвращает понятную ошибку `503` с инструкцией (никогда не хардкодит ключи в коде).

### 4.2. `POST /api/ai/refine`
- **Модель:** `gemini-3.1-flash-lite-preview`
- **Вход:** `{ lessonContext, targetType: 'stage' | 'notes' | 'handouts', content, instruction }`
- **Выход:** Обновлённый текст/этап от Gemini.

---

## 5. Дизайн-система (Токены)
- **Светлая тема:**
  - Фон страницы: `#FAF8F5` (тёплый редакционный белый)
  - Поверхность карточек / сайдбара: `#FFFFFF` / `#F3EFEA`
  - Основной текст: `#1F1D1A`
  - Вторичный текст: `#6B655E`
  - Акцент (бордовый/терракотовый): `#9B3B32` (hover `#7F2D26`)
  - Границы: `#E6E0D8`
- **Тёмная тема:**
  - Фон страницы: `#161412`
  - Поверхность карточек / сайдбара: `#1F1C19` / `#26221E`
  - Основной текст: `#F2EDE7`
  - Вторичный текст: `#A39B91`
  - Акцент: `#D97368` (hover `#E5887E`)
  - Границы: `#332E29`

---

## 6. Критерии приёмки и верификация
1. `npm run lint` и `npx tsc --noEmit` проходят без ошибок.
2. `npm run build` завершается успешно.
3. Playwright E2E тесты (`npx playwright test`) проверяют:
   - Отображение дашборда «Сегодня и эта неделя» и навигацию по сайдбару.
   - Переключение Light/Dark темы.
   - Открытие редактора урока, добавление/редактирование этапа хронологии и заметок, пересчёт минут.
   - Работу календаря-расписания и фильтров в библиотеке (9/10/11 классы, предметы).
   - Работу режима «Проведение урока» (запуск/пауза таймера, переключение этапа).
   - Экспорт в Markdown и открытие мастера создания с ИИ (с моком или проверкой API).
4. После каждого крупного шага выполнен `git commit`.
5. Код опубликован в GitHub (`gh`) и задеплоен на Netlify (`netlify`).
