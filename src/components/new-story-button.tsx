import { RotateCcw } from "lucide-react";
import { useCallback, useState } from "react";
import { useLanguage } from "../context/language-context";
import { useSessionContext } from "../context/session-context";
import { useStoryContext } from "../context/story-context";
import { Button } from "./button";
import { ConfirmDialog } from "./confirm-dialog";
import { Tooltip } from "./tooltip";

export function NewStoryButton() {
  const { t } = useLanguage();
  const { resetSession } = useSessionContext();
  const { parts, finished, isPending, reset } = useStoryContext();
  const [confirming, setConfirming] = useState(false);

  const startNew = useCallback(() => {
    setConfirming(false);
    resetSession();
    reset();
  }, [resetSession, reset]);

  const handleClick = useCallback(() => {
    // A finished story is already saved and complete: no need to ask.
    if (finished) startNew();
    else setConfirming(true);
  }, [finished, startNew]);

  const cancel = useCallback(() => setConfirming(false), []);

  if (parts.length === 0) return null;

  return (
    <>
      {/* The label is visible on larger screens; the tooltip only matters for the icon-only mobile layout. */}
      <Tooltip label={t("newStory")} align="end" bubbleClassName="sm:hidden">
        <Button
          className="max-sm:size-10 max-sm:justify-center max-sm:p-0"
          type="button"
          onClick={handleClick}
          disabled={isPending}
          aria-label={t("newStory")}
        >
          <span className="hidden sm:inline">{t("newStory")}</span>
          <RotateCcw className="size-4" />
        </Button>
      </Tooltip>
      <ConfirmDialog
        open={confirming}
        title={t("newStory")}
        message={t("newStoryConfirm")}
        onConfirm={startNew}
        onCancel={cancel}
      />
    </>
  );
}
