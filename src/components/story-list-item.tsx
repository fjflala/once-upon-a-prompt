import { Download, Trash2 } from "lucide-react";
import { useCallback } from "react";
import { Tooltip } from "./tooltip";
import { useLanguage } from "../context/language-context";
import type { SavedStory } from "../stories";

type StoryListItemProps = {
  story: SavedStory;
  active: boolean;
  /** A part is being written: other stories can't be opened or deleted meanwhile. */
  busy: boolean;
  onSelect: (story: SavedStory) => void;
  onDelete: (story: SavedStory) => void;
  onDownload: (story: SavedStory) => void;
};

export function StoryListItem({ story, active, busy, onSelect, onDelete, onDownload }: StoryListItemProps) {
  const { t, language } = useLanguage();
  const name = story.title || t("untitledStory");
  const locked = busy && !active;

  const handleSelect = useCallback(() => onSelect(story), [onSelect, story]);
  const handleDelete = useCallback(() => onDelete(story), [onDelete, story]);
  const handleDownload = useCallback(() => onDownload(story), [onDownload, story]);

  const date = new Date(story.updatedAt);
  const formattedDate = date.toLocaleDateString(language, { day: "numeric", month: "short", year: "numeric" });

  return (
    <li
      className={`group flex items-center gap-1 rounded-md hover:bg-foreground/5 ${
        active ? "bg-foreground/10" : ""
      }`}
    >
      <button
        type="button"
        onClick={handleSelect}
        disabled={locked}
        title={locked ? t("storiesBusy") : undefined}
        aria-current={active ? "true" : undefined}
        className="min-w-0 flex-1 rounded-md px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
      >
        <span className="block truncate font-medium">{name}</span>
        <span className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          <time dateTime={date.toISOString()}>{formattedDate}</time>
          <span aria-hidden>·</span>
          <span>{story.finished ? t("statusFinished") : t("statusInProgress")}</span>
        </span>
      </button>
      <Tooltip label={t("downloadStoryPdf")} align="end">
        <button
          type="button"
          onClick={handleDownload}
          aria-label={`${t("downloadStoryPdf")}: ${name}`}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Download className="size-4" />
        </button>
      </Tooltip>
      <Tooltip label={t("deleteStory")} align="end">
        <button
          type="button"
          onClick={handleDelete}
          disabled={busy}
          aria-label={`${t("deleteStory")}: ${name}`}
          className="mr-1 flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
        >
          <Trash2 className="size-4" />
        </button>
      </Tooltip>
    </li>
  );
}
