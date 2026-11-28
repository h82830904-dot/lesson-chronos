"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  Clock,
  Library,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { AiWizardModal } from "@/components/ai/AiWizardModal";
import { Lesson } from "@/lib/types";

interface SidebarProps {
  onOpenAiWizard?: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Сегодня и неделя", icon: Clock },
  { href: "/schedule", label: "Расписание", icon: CalendarDays },
  { href: "/library", label: "Библиотека уроков", icon: Library },
];

export function Sidebar({ onOpenAiWizard }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [localWizardOpen, setLocalWizardOpen] = useState(false);

  // Hide sidebar in Live Lesson mode for distraction-free teaching
  if (pathname.endsWith("/live")) {
    return null;
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 group"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-xs transition-transform group-hover:scale-105"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <div className="font-editorial text-lg font-semibold leading-none tracking-tight">
                Хронограф
              </div>
              <div
                className="mt-0.5 text-[11px]"
                style={{ color: "var(--text-secondary)" }}
              >
                9–11 кл. • Гуманитарный
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Закрыть меню"
            className="rounded-md p-1.5 lg:hidden"
            style={{ color: "var(--text-secondary)" }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Primary AI CTA */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            if (onOpenAiWizard) {
              onOpenAiWizard();
            } else {
              setLocalWizardOpen(true);
            }
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all hover:opacity-95 active:scale-[0.99] cursor-pointer shadow-xs"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--accent-text)",
          }}
        >
          <Sparkles className="h-4 w-4" />
          <span>Создать с ИИ</span>
        </button>

        {/* Navigation */}
        <nav className="space-y-1" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
                style={{
                  backgroundColor: isActive ? "var(--accent-soft)" : "transparent",
                  color: isActive ? "var(--accent)" : "var(--text-secondary)",
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Quick grade links */}
        <div className="space-y-2 pt-2">
          <div
            className="px-3 text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Классы
          </div>
          <div className="space-y-0.5">
            {[9, 10, 11].map((grade) => (
              <Link
                key={grade}
                href={`/library?grade=${grade}`}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors hover:opacity-80"
                style={{ color: "var(--text-secondary)" }}
              >
                <span>{grade} класс</span>
                <span
                  className="font-mono-time text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  {grade} кл.
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Footer: Theme toggle */}
      <div
        className="border-t pt-3"
        style={{ borderColor: "var(--border-color)" }}
      >
        <button
          type="button"
          onClick={toggleTheme}
          data-testid="theme-toggle"
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer"
          style={{ color: "var(--text-secondary)" }}
        >
          <span className="flex items-center gap-2.5">
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
            <span>{theme === "dark" ? "Светлая тема" : "Тёмная тема"}</span>
          </span>
          <span
            className="rounded px-1.5 py-0.5 text-[10px] uppercase"
            style={{
              backgroundColor: "var(--bg-subtle)",
              color: "var(--text-muted)",
            }}
          >
            {theme}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header
        className="no-print sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 lg:hidden"
        style={{
          backgroundColor: "var(--bg-sidebar)",
          borderColor: "var(--border-color)",
        }}
      >
        <Link href="/" className="flex items-center gap-2">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md text-white"
            style={{ backgroundColor: "var(--accent)" }}
          >
            <BookOpen className="h-3.5 w-3.5" />
          </span>
          <span className="font-editorial text-base font-semibold">
            Хронограф
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Переключить тему"
            className="rounded-md p-2"
            style={{ color: "var(--text-secondary)" }}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Открыть меню"
            className="rounded-md p-2"
            style={{ color: "var(--text-primary)" }}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="h-full w-68 border-r shadow-xl"
            style={{
              backgroundColor: "var(--bg-sidebar)",
              borderColor: "var(--border-color)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop fixed sidebar */}
      <aside
        className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r"
        style={{
          backgroundColor: "var(--bg-sidebar)",
          borderColor: "var(--border-color)",
        }}
      >
        {sidebarContent}
      </aside>

      <AiWizardModal
        open={localWizardOpen}
        onClose={() => setLocalWizardOpen(false)}
        onCreated={(lesson: Lesson) => {
          setLocalWizardOpen(false);
          router.push(`/lessons/${lesson.id}`);
        }}
      />
    </>
  );
}
