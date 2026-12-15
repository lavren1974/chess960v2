"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks/use-theme";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation();
  return (
    <button type="button" onClick={() => setTheme(theme === "dark" ? "lofi" : "dark")} className="btn btn-ghost btn-square preference-button" aria-label={t("interface.theme")} title={t("interface.theme")}>
      {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
