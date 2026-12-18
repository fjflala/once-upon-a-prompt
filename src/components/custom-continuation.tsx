import * as Popover from "@radix-ui/react-popover";
import { Pencil } from "lucide-react";
import { useCallback, type ChangeEvent, type KeyboardEvent } from "react";
import { useLanguage } from "../context/language-context";
import { Button } from "./button";

type CustomContinuationProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  text: string;
  onTextChange: (text: string) => void;
  /** Called with the trimmed text; the parent decides what to close and clear. */
  onSubmit: (text: string) => void;
  disabled?: boolean;
};

/**
 * Discreet link that opens a small popover to write a continuation by hand.
 * Controlled by the parent so it can be kept mutually exclusive with the option cards.
 * It builds on Radix directly because `Popover` only supports an icon-button trigger.
 */
export function CustomContinuation({ open, onOpenChange, text, onTextChange, onSubmit, disabled }: CustomContinuationProps) {
  const { t } = useLanguage();
  const canSubmit = text.trim().length > 0;

  const submit = useCallback(() => {
    const value = text.trim();
    if (value) onSubmit(value);
  }, [text, onSubmit]);

  const handleChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => onTextChange(e.currentTarget.value), [onTextChange]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
      e.preventDefault();
      submit();
    },
    [submit],
  );

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>
        <button
          type="button"
          disabled={disabled}
          className="inline-flex items-center gap-1.5 rounded text-xs text-muted-foreground hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60"
        >
          <Pencil className="size-3" aria-hidden />
          {t("writeOwnContinuation")}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          className="z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2 rounded-xl border border-border bg-card p-3 text-card-foreground shadow-lg print:hidden"
        >
          <label htmlFor="custom-continuation" className="sr-only">
            {t("customContinuation")}
          </label>
          <textarea
            id="custom-continuation"
            rows={3}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={t("customContinuation")}
            className="w-full resize-none rounded-lg border border-border bg-background p-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
          />
          <div className="flex justify-end">
            <Button type="button" onClick={submit} disabled={!canSubmit}>
              {t("continue")}
            </Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
