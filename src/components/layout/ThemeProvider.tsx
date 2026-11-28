"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useIsClient } from "@/lib/store";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const isClient = useIsClient();
  const [themeOverride, setThemeOverride] = useState<Theme | null>(null);

  const savedTheme: Theme =
    isClient && window.localStorage.getItem("chronograph-theme") === "dark"
      ? "dark"
      : "light";
  const theme: Theme = themeOverride ?? savedTheme;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("chronograph-theme", next);
    setThemeOverride(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
