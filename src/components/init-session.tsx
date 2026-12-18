import { ArrowRight, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useSessionContext } from "../context/session-context";
import { useStoryContext } from "../context/story-context";
import { useLanguage } from "../context/language-context";
import { SUPPORTED_BROWSERS, checkLanguageModelSupport } from "../browser-support";
import { BrowserIcon } from "./browser-icon";
import { ShareLink } from "./share-link";

export function InitSession() {
  const { startSession, session, isPending } = useSessionContext();
  const { parts } = useStoryContext();
  const { t } = useLanguage();

  // null while the check runs.
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    checkLanguageModelSupport().then((result) => {
      if (!cancelled) setSupported(result.supported);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleStart = useCallback(() => startSession(), [startSession]);

  // A story loaded from the menu is shown without the start screen.
  if (session || parts.length > 0) return;

  return (
    <section className="flex flex-col items-center text-center gap-8 max-w-2xl animate-fade-in-up">
      <h1 className="font-parisienne text-5xl sm:text-8xl leading-[0.75] pb-2">{t("title")}</h1>
      <p className="text-muted-foreground text-lg sm:text-xl max-w-xl text-balance">
        {t("tagline")}
      </p>

      <div
        role="note"
        className="flex items-start gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-left text-sm text-amber-900 dark:text-amber-200"
      >
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>{t("browserWarning")}</p>
      </div>

      {supported === null ? (
        <div className="h-[3.75rem]" aria-hidden />
      ) : supported ? (
        <button
          type="button"
          onClick={handleStart}
          disabled={isPending}
          aria-busy={isPending}
          className="group inline-flex items-center gap-3 rounded-full bg-accent text-accent-foreground px-8 py-4 text-lg font-medium transition hover:scale-105 hover:opacity-90 active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:opacity-60 disabled:pointer-events-none"
        >
          {isPending ? t("starting") : t("start")}
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </button>
      ) : (
        <div className="flex w-full flex-col items-center gap-4">
          <p className="text-muted-foreground text-balance">{t("unsupportedBrowserText")}</p>
          <ul className="flex flex-wrap items-center justify-center gap-4">
            {SUPPORTED_BROWSERS.map((browser) => (
              <li key={browser.id}>
                <a
                  href={browser.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`${t("openInBrowser")} ${browser.name}`}
                  className="flex w-28 flex-col items-center gap-2 rounded-xl border border-border bg-card px-3 py-4 text-sm transition hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <BrowserIcon id={browser.id} className="size-8" />
                  {browser.name}
                </a>
              </li>
            ))}
          </ul>
          <ShareLink url={window.location.href} />
        </div>
      )}
    </section>
  );
}
