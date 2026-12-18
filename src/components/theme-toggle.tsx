import { Moon, Sun } from "lucide-react";
import { useCallback, useState } from "react";
import { useLanguage } from "../context/language-context";
import { IconButton } from "./icon-button";

export function ThemeToggle() {
  const { t } = useLanguage();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  const toggle = useCallback(() => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Storage unavailable: theme applies for this visit only.
    }
    setDark(next);
  }, [dark]);

  const label = dark ? t("toLight") : t("toDark");
  return (
    <IconButton type="button" onClick={toggle} aria-label={label} tooltipAlign="end">
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </IconButton>
  );
}
