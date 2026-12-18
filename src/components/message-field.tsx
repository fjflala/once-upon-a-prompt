import { useCallback, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { useLanguage } from "../context/language-context";
import { RotatingPlaceholder } from "./rotating-placeholder";

const PLACEHOLDER_KEYS = [
  "messagePlaceholder",
  "messagePlaceholder2",
  "messagePlaceholder3",
  "messagePlaceholder4",
] as const;

/** Textarea (with a visually hidden label) whose placeholder rotates through example ideas. */
export function MessageField({
  disabled,
  onContentChange,
}: {
  disabled: boolean;
  /** Reports whether the field holds non-whitespace text (i.e. it can be sent). */
  onContentChange?: (hasContent: boolean) => void;
}) {
  const { t } = useLanguage();
  const [hasText, setHasText] = useState(false);

  const handleChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    const { value } = e.currentTarget;
    setHasText(value.length > 0);
    onContentChange?.(value.trim().length > 0);
  }, [onContentChange]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
      e.preventDefault();
      if (disabled || !e.currentTarget.value.trim()) return;
      e.currentTarget.form?.requestSubmit();
    },
    [disabled],
  );

  return (
    <div className="relative">
      <label htmlFor="message" className="sr-only">
        {t("messageLabel")}
      </label>
      <textarea
        name="message"
        id="message"
        disabled={disabled}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
        className="w-full resize-none focus-within:outline-none"
      ></textarea>
      <RotatingPlaceholder texts={PLACEHOLDER_KEYS.map((key) => t(key))} active={!hasText} />
    </div>
  );
}
