import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, JetBrains_Mono, Lora } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Sidebar } from "@/components/layout/Sidebar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "cyrillic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Хронограф — Планировщик уроков для учителей 9–11 классов",
  description:
    "Редакционный планировщик уроков для гуманитарных дисциплин: хронология по минутам, заметки учителя и генерация на Gemini 3.1 Flash Lite.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${inter.variable} ${lora.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeProvider>
          <div className="min-h-screen lg:flex">
            <Suspense fallback={null}>
              <Sidebar />
            </Suspense>
            <main className="flex-1 lg:pl-64 print-clean">{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
