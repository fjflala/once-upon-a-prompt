import { Check, Globe } from "lucide-react";
import { useLanguage } from "../context/language-context";
import { LANGUAGES, type Language } from "../i18n";
import { Popover } from "./popover";

/** Header control to pick the UI / story language from a popover. */
export function LanguageMenu() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <Popover label={t("languageMenu")} icon={<Globe className="size-4" />}>
      {(close) => (
        <ul className="flex flex-col gap-0.5">
          {(Object.entries(LANGUAGES) as [Language, (typeof LANGUAGES)[Language]][]).map(([code, { label }]) => (
            <li key={code}>
              <button
                type="button"
                lang={code}
                aria-pressed={code === language}
                onClick={() => {
                  setLanguage(code);
                  close();
                }}
                className="flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-sm hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring"
              >
                {label}
                {code === language && <Check className="size-4" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Popover>
  );
}
