"use client";

import { useEffect } from "react";
import { Icon } from "@/components/ui/icon";

type Theme = "light" | "dark";

export function ThemeToggle({ subtle = false }: { subtle?: boolean }) {
  useEffect(() => {
    const saved = window.localStorage.getItem("sprintpro-theme");
    if (saved === "dark" || saved === "light") document.documentElement.dataset.theme = saved;
  }, []);

  function toggleTheme() {
    const current = document.documentElement.dataset.theme ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next: Theme = current === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("sprintpro-theme", next);
  }

  return <button className={`theme-toggle${subtle ? " theme-toggle-subtle" : ""}`} type="button" onClick={toggleTheme} aria-label="Toggle color theme" title="Toggle color theme"><Icon className="theme-moon" name="moon" /><Icon className="theme-sun" name="sun" /></button>;
}
