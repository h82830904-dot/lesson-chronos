import { useSyncExternalStore } from "react";
import { Grade, Lesson, Subject } from "./types";

const emptySubscribe = () => () => {};

export function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const STORAGE_KEY = "chronograph_lessons_v1";

export function formatDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDateISO(d);
}

export function getSeedLessons(): Lesson[] {
  const today = addDaysISO(0);
  const tomorrow = addDaysISO(1);
  const inTwoDays = addDaysISO(2);
  const yesterday = addDaysISO(-1);

  return [
    {
      id: "lesson-hist-10-reforms",
      title: "Великие реформы Александра II: от замысла к реализации",
      subject: "История",
      grade: 10,
      date: today,
      timeSlot: "09:30",
      totalDurationMinutes: 45,
      status: "ready",
      goal: "Проанализировать причины, содержание и противоречия отмены крепостного права и земской реформы 1864 года.",
      timeline: [
        {
          id: "st-1",
          title: "Мотивация и исторический контекст",
          durationMinutes: 6,
          description:
            "Разбор поражения в Крымской войне как триггера модернизации. Вопрос классу: почему реформа «сверху» стала неизбежной?",
          teacherTip: "Зафиксировать на доске три ключевых противоречия 1850-х.",
        },
        {
          id: "st-2",
          title: "Мини-лекция: Манифест 19 февраля 1861 года",
          durationMinutes: 12,
          description:
            "Механизм выкупной операции, статус «временнообязанных» крестьян и проблема отрезков.",
          teacherTip: "Показать схему расчёта выкупных платежей (20% сразу + 80% ссуда государства под 6%).",
        },
        {
          id: "st-3",
          title: "Работа с первоисточниками в парах",
          durationMinutes: 15,
          description:
            "Сравнение отрывков из Манифеста 1861 г. и воспоминаний современников (К. Д. Кавелин, Н. Г. Чернышевский).",
          teacherTip: "Пройти по рядам и помочь 2–3 парам с формулировкой аргумента.",
        },
        {
          id: "st-4",
          title: "Дискуссия: компромисс или полумера?",
          durationMinutes: 8,
          description:
            "Короткие выступления пар с опорой на цитаты из источников. Связь с земской и судебной реформами.",
        },
        {
          id: "st-5",
          title: "Итог и домашнее задание",
          durationMinutes: 4,
          description:
            "Рефлексия «один главный вывод» + эссе на выбор о последствиях реформы для пореформенной деревни.",
        },
      ],
      teacherNotes:
        "Цитата для эпиграфа: «Лучше отменить крепостное право сверху, нежели дожидаться того времени, когда оно само собой начнёт отменяться снизу» (Александр II, 1856).\n\nАкцент для 10 класса: не сводить тему к датам — важно, чтобы ученики увидели конфликт интересов между помещиками, крестьянами и государственным бюджетом.",
      handouts:
        "1. Фрагмент Манифеста 19 февраля 1861 г. (о личной свободе и надельной земле).\n2. Выдержка из письма К. Д. Кавелина об условиях выкупа.\n3. Вопросы к тексту: Какие права получили крестьяне немедленно? Почему сохранялась община?",
      assessmentCriteria:
        "• «5» — приведены 2+ точных аргумента с опорой на источник и исторический контекст.\n• «4» — позиция сформулирована верно, есть 1 аргумент из текста.\n• «3» — пересказ фрагмента без собственного вывода.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "lesson-lit-11-bulgakov",
      title: "Три мира в романе М. А. Булгакова «Мастер и Маргарита»",
      subject: "Литература",
      grade: 11,
      date: today,
      timeSlot: "11:25",
      totalDurationMinutes: 45,
      status: "draft",
      goal: "Выявить художественные особенности и смысловую связь московского, ершалаимского и потустороннего миров романа.",
      timeline: [
        {
          id: "st-lit-1",
          title: "Вхождение в тему: композиция «роман в романе»",
          durationMinutes: 7,
          description:
            "Краткий обзор структуры романа. Запись схемы трёх миров на доске.",
        },
        {
          id: "st-lit-2",
          title: "Анализ сцен: Патриаршие пруды и Ершалаим",
          durationMinutes: 18,
          description:
            "Сопоставление стиля, цветовой палитры и интонации глав о Москве 1930-х и допроса Иешуа Пилатом.",
          teacherTip: "Обратить внимание на контраст сатиры и высокой трагедии.",
        },
        {
          id: "st-lit-3",
          title: "Групповая дискуссия: роль Воланда",
          durationMinutes: 14,
          description:
            "Почему эпиграф взят из «Фауста» Гёте? Является ли Воланд силой возмездия или искушения?",
        },
        {
          id: "st-lit-4",
          title: "Подведение итогов и задание к сочинению",
          durationMinutes: 6,
          description:
            "Формулировка тезисов для итогового сочинения по теме «Выбор и ответственность».",
        },
      ],
      teacherNotes:
        "Эпиграф: «...Так кто ж ты, наконец? — Я — часть той силы, что вечно хочет зла и вечно совершает благо».\n\nЗаметка для себя: напомнить 11-классникам про параллель между мотивом трусости Пилата и конформизмом московских литераторов в МАССОЛИТе.",
      handouts:
        "Таблица для заполнения в группах:\n| Критерий | Москва 1930-х | Ершалаим | Мир Воланда |\n| Время и пространство | ... | ... | ... |\n| Ключевой конфликт | ... | ... | ... |",
      assessmentCriteria:
        "• Точность текстовых примеров (названия глав, детали).\n• Умение сопоставлять композиционные линии.\n• Аргументированность устного ответа в дискуссии.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "lesson-soc-9-law",
      title: "Правовое государство и гражданское общество",
      subject: "Обществознание",
      grade: 9,
      date: tomorrow,
      timeSlot: "10:25",
      totalDurationMinutes: 45,
      status: "ready",
      goal: "Систематизировать признаки правового государства и механизмы взаимодействия гражданского общества с властью (подготовка к ОГЭ).",
      timeline: [
        {
          id: "st-soc-1",
          title: "Разминка: кейс о конфликте интересов",
          durationMinutes: 6,
          description:
            "Разбор короткой бытовой ситуации: кто и как должен ограничивать власть в государстве?",
        },
        {
          id: "st-soc-2",
          title: "Признаки правового государства",
          durationMinutes: 14,
          description:
            "Верховенство права, разделение властей (законодательная, исполнительная, судебная), взаимная ответственность.",
        },
        {
          id: "st-soc-3",
          title: "Практикум формата ОГЭ (задания 12–14)",
          durationMinutes: 18,
          description:
            "Решение 5 типовых заданий с разбором частых ловушек в формулировках.",
        },
        {
          id: "st-soc-4",
          title: "Рефлексия и ДЗ",
          durationMinutes: 7,
          description:
            "Мини-тест на 3 вопроса + составить 2 примера институтов гражданского общества.",
        },
      ],
      teacherNotes:
        "Важно разграничить для 9 класса: полиция и министерства — это государство, а профсоюзы, благотворительные фонды и волонтёрские движения — гражданское общество.",
      handouts:
        "Карточки с 5 ситуациями для классификации: «Государственный орган» vs «Институт гражданского общества».",
      assessmentCriteria:
        "• Верное решение 4–5 заданий практикума — «5».\n• 3 задания — «4».\n• Менее 3 — разбор ошибок на консультации.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "lesson-rus-11-essay",
      title: "Композиция и аргументация в сочинении ЕГЭ (задание 27)",
      subject: "Русский язык",
      grade: 11,
      date: inTwoDays,
      timeSlot: "12:20",
      totalDurationMinutes: 45,
      status: "draft",
      goal: "Отработать формулировку проблемы, комментария с двумя примерами-иллюстрациями и смысловой связки.",
      timeline: [
        {
          id: "st-rus-1",
          title: "Чек-лист критериев К1–К4",
          durationMinutes: 8,
          description: "Быстрый разбор типичных потерь баллов на проверке.",
        },
        {
          id: "st-rus-2",
          title: "Анализ исходного текста",
          durationMinutes: 15,
          description: "Поиск проблемы и двух ключевых эпизодов для комментария.",
        },
        {
          id: "st-rus-3",
          title: "Написание черновика связки",
          durationMinutes: 16,
          description: "Индивидуальная работа и взаимопроверка в парах.",
        },
        {
          id: "st-rus-4",
          title: "Итог урока",
          durationMinutes: 6,
          description: "Чтение 2 удачных фрагментов вслух и домашнее задание.",
        },
      ],
      teacherNotes:
        "Напомнить ученикам: связка между примерами должна не просто называться («противопоставлены»), но и анализироваться (что именно это противопоставление помогает понять автору).",
      handouts: "Распечатка текста для анализа + памятка клише для связок.",
      assessmentCriteria:
        "Оценка по критериям К1–К4 (формулировка проблемы, комментарий, авторская позиция, собственное мнение).",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "lesson-hist-9-coldwar",
      title: "Начало холодной войны и биполярный мир (1945–1953)",
      subject: "История",
      grade: 9,
      date: yesterday,
      timeSlot: "08:30",
      totalDurationMinutes: 45,
      status: "completed",
      goal: "Понять причины перехода от антигитлеровской коалиции к противостоянию СССР и США.",
      timeline: [
        {
          id: "st-cw-1",
          title: "Фултонская речь У. Черчилля",
          durationMinutes: 10,
          description: "Разбор понятия «железный занавес».",
        },
        {
          id: "st-cw-2",
          title: "Доктрина Трумэна, план Маршалла и СЭВ",
          durationMinutes: 20,
          description: "Сравнительная таблица двух блоков: НАТО и ОВД (предпосылки).",
        },
        {
          id: "st-cw-3",
          title: "Берлинский кризис 1948–1949 гг.",
          durationMinutes: 10,
          description: "Карта разделённой Германии.",
        },
        {
          id: "st-cw-4",
          title: "Закрепление",
          durationMinutes: 5,
          description: "Устный опрос по ключевым датам.",
        },
      ],
      teacherNotes: "Урок прошёл динамично, 9 «Б» активно включился в разбор карикатур 1947 года.",
      handouts: "Исторические карикатуры и фрагмент Фултонской речи.",
      assessmentCriteria: "Устные ответы и заполненная сравнительная таблица.",
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function loadLessons(): Lesson[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = getSeedLessons();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    const parsed = JSON.parse(raw) as Lesson[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLessons(lessons: Lesson[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lessons));
}

export function getLessonById(id: string): Lesson | undefined {
  return loadLessons().find((l) => l.id === id);
}

export function upsertLesson(lesson: Lesson): Lesson[] {
  const lessons = loadLessons();
  const idx = lessons.findIndex((l) => l.id === lesson.id);
  const updated = { ...lesson, updatedAt: new Date().toISOString() };
  const next =
    idx >= 0
      ? lessons.map((l, i) => (i === idx ? updated : l))
      : [updated, ...lessons];
  saveLessons(next);
  return next;
}

export function deleteLesson(id: string): Lesson[] {
  const next = loadLessons().filter((l) => l.id !== id);
  saveLessons(next);
  return next;
}

export function createBlankLesson(overrides?: Partial<Lesson>): Lesson {
  const id = `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const today = formatDateISO(new Date());
  const blank: Lesson = {
    id,
    title: "Новый урок",
    subject: "История" as Subject,
    grade: 10 as Grade,
    date: today,
    timeSlot: "09:30",
    totalDurationMinutes: 45,
    status: "draft",
    goal: "",
    timeline: [
      {
        id: `st-${Date.now()}-1`,
        title: "Организационный момент и мотивация",
        durationMinutes: 5,
        description: "Постановка проблемного вопроса урока.",
      },
      {
        id: `st-${Date.now()}-2`,
        title: "Основная часть",
        durationMinutes: 25,
        description: "Изучение нового материала и работа с источниками.",
      },
      {
        id: `st-${Date.now()}-3`,
        title: "Закрепление и рефлексия",
        durationMinutes: 15,
        description: "Обсуждение выводов и домашнее задание.",
      },
    ],
    teacherNotes: "",
    handouts: "",
    assessmentCriteria: "",
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
  upsertLesson(blank);
  return blank;
}
