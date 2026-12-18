import { Loader2 } from "lucide-react";
import { useLanguage } from "../context/language-context";

/** Live region that is always mounted so screen readers announce when writing starts. */
export function PendingIndicator({ pending, className = "" }: { pending: boolean; className?: string }) {
  const { t } = useLanguage();

  return (
    <div role="status" aria-live="polite" className={`flex items-center justify-center gap-2 text-sm text-muted-foreground ${className}`}>
      {pending && (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {t("writing")}
        </>
      )}
    </div>
  );
}
