import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect } from "react";
import { useStoryContext } from "../context/story-context";
import { useLanguage } from "../context/language-context";
import { IconButton } from "./icon-button";

/** Previous / next controls pinned to the vertical middle of each side, so they never move with the content. */
export function StoryNavigation() {
  const { index, parts, goTo, isPending } = useStoryContext();
  const { t } = useLanguage();

  const goPrevious = useCallback(() => goTo(index - 1), [goTo, index]);
  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);

  const canGoPrevious = index > 0 && !isPending;
  const canGoNext = index < parts.length - 1 && !isPending;

  const hasPages = parts.length > 1;

  // Left / right arrows turn the page, unless the user is typing, picking an option or inside a modal.
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest(
            "input, textarea, select, fieldset, [role='radiogroup'], [role='radio'], [role='slider'], [role='dialog'], [role='alertdialog']",
          ))
      ) {
        return;
      }
      // A modal or popover is open: leave the keys to it.
      if (document.querySelector("[role='dialog'], [role='alertdialog']")) return;
      if (e.key === "ArrowLeft" && canGoPrevious) {
        e.preventDefault();
        goTo(index - 1);
      } else if (e.key === "ArrowRight" && canGoNext) {
        e.preventDefault();
        goTo(index + 1);
      }
    },
    [canGoPrevious, canGoNext, goTo, index],
  );

  useEffect(() => {
    if (!hasPages) return;
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [hasPages, handleKeyDown]);

  if (!hasPages) return null;

  return (
    <nav className="print:hidden">
      <div className="fixed top-1/2 left-4 z-20 -translate-y-1/2">
        <IconButton
          aria-label={t("previous")}
          tooltipAlign="start"
          aria-keyshortcuts="ArrowLeft"
          disabled={!canGoPrevious}
          onClick={goPrevious}
          className="size-14! sm:size-16! bg-background"
        >
          <ChevronLeft className="size-6 sm:size-7" />
        </IconButton>
      </div>
      <div className="fixed top-1/2 right-4 z-20 -translate-y-1/2">
        <IconButton
          aria-label={t("next")}
          tooltipAlign="end"
          aria-keyshortcuts="ArrowRight"
          disabled={!canGoNext}
          onClick={goNext}
          className="size-14! sm:size-16! bg-background"
        >
          <ChevronRight className="size-6 sm:size-7" />
        </IconButton>
      </div>
    </nav>
  );
}
