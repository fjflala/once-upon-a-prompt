import { BookOpen, Menu, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useCallback, useRef, useState } from "react";
import { useLanguage } from "../context/language-context";
import { useStories } from "../context/stories-context";
import { useStoryContext } from "../context/story-context";
import { useSessionContext } from "../context/session-context";
import { usePrint } from "../context/print-context";
import type { SavedStory } from "../stories";
import { ConfirmDialog } from "./confirm-dialog";
import { IconButton } from "./icon-button";
import { StoryListItem } from "./story-list-item";

export function StoriesDrawer() {
  const { t } = useLanguage();
  const { stories, remove } = useStories();
  const { storyId, load, reset, isPending } = useStoryContext();
  const { resetSession } = useSessionContext();
  const { printStory } = usePrint();
  const [open, setOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SavedStory | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  const openDrawer = useCallback(() => setOpen(true), []);

  const select = useCallback(
    (story: SavedStory) => {
      if (story.id !== storyId) load(story);
      close();
    },
    [storyId, load, close],
  );

  const requestDelete = useCallback((story: SavedStory) => setPendingDelete(story), []);
  const cancelDelete = useCallback(() => setPendingDelete(null), []);

  const confirmDelete = useCallback(() => {
    if (!pendingDelete) return;
    // Deleting the story being read returns to the start screen.
    if (pendingDelete.id === storyId) {
      resetSession();
      reset();
    }
    remove(pendingDelete.id);
    setPendingDelete(null);
  }, [pendingDelete, storyId, resetSession, reset, remove]);

  const downloadPdf = useCallback(
    (story: SavedStory) => printStory({ title: story.title, parts: story.parts }),
    [printStory],
  );

  return (
    <>
      <div className="fixed top-4 left-4 z-10 print:hidden">
        <IconButton
          ref={triggerRef}
          type="button"
          onClick={openDrawer}
          aria-label={t("openStories")}
          tooltipAlign="start"
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <Menu className="size-4" />
        </IconButton>
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-30 bg-black/40 data-[state=open]:animate-overlay-in data-[state=closed]:animate-overlay-out print:hidden" />
          <Dialog.Content
            aria-describedby={undefined}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              triggerRef.current?.focus();
            }}
            className="fixed inset-y-0 left-0 z-30 flex w-[min(20rem,85vw)] flex-col border-r border-border bg-background shadow-xl data-[state=open]:animate-drawer-in data-[state=closed]:animate-drawer-out print:hidden"
          >
            <header className="flex items-center justify-between gap-2 p-4">
              <Dialog.Title className="font-parisienne text-3xl">{t("stories")}</Dialog.Title>
              <Dialog.Close asChild>
                <IconButton type="button" aria-label={t("closeStories")} tooltipAlign="end">
                  <X className="size-4" />
                </IconButton>
              </Dialog.Close>
            </header>

          {stories.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center text-muted-foreground">
              <BookOpen className="size-8" aria-hidden />
              <p className="font-medium text-foreground">{t("noStories")}</p>
              <p className="text-sm text-balance">{t("noStoriesHint")}</p>
            </div>
          ) : (
            <ul className="flex-1 space-y-1 overflow-y-auto px-2 pb-4">
              {stories.map((story) => (
                <StoryListItem
                  key={story.id}
                  story={story}
                  active={story.id === storyId}
                  busy={isPending}
                  onSelect={select}
                  onDelete={requestDelete}
                  onDownload={downloadPdf}
                />
              ))}
            </ul>
          )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <ConfirmDialog
        open={pendingDelete !== null}
        title={t("deleteStory")}
        message={t("deleteStoryConfirm")}
        confirmLabel={t("delete")}
        destructive
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </>
  );
}
