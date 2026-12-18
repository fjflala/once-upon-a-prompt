import { Check, Share2 } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type FocusEvent } from "react";
import { useLanguage } from "../context/language-context";

/** Read-only field with the app's URL and a button, joined together, that copies it. */
export function ShareLink({ url }: { url: string }) {
  const { t } = useLanguage();
  const inputId = useId();
  const [copied, setCopied] = useState(false);
  const timeout = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard unavailable (insecure context / denied): select the text so it can be copied by hand.
      (document.getElementById(inputId) as HTMLInputElement | null)?.select();
      return;
    }
    setCopied(true);
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setCopied(false), 2000);
  }, [url, inputId]);

  const selectAll = useCallback((e: FocusEvent<HTMLInputElement>) => e.currentTarget.select(), []);

  return (
    <div className="w-full max-w-md">
      <label htmlFor={inputId} className="sr-only">
        {t("shareLinkLabel")}
      </label>
      <div className="flex w-full">
        <input
          id={inputId}
          type="text"
          readOnly
          value={url}
          onFocus={selectAll}
          className="min-w-0 flex-1 rounded-l-md border border-r-0 border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        />
        <button
          type="button"
          onClick={copy}
          aria-label={t("copyLink")}
          title={t("copyLink")}
          className="flex size-10 shrink-0 items-center justify-center rounded-r-md border border-border bg-accent text-accent-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
        </button>
      </div>
      <p role="status" className="mt-1 h-4 text-xs text-muted-foreground">
        {copied ? t("linkCopied") : ""}
      </p>
    </div>
  );
}
