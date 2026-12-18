import { useStoryContext } from "../context/story-context";

/** "1 / 3" indicator centered in the app header. */
export function StoryPageCount() {
  const { index, parts } = useStoryContext();

  if (parts.length <= 1) return null;

  return (
    <div className="fixed top-4 left-1/2 z-10 flex h-10 -translate-x-1/2 items-center print:hidden">
      <span
        aria-live="polite"
        className="rounded-full border border-border bg-background/80 px-3 py-1 text-sm tabular-nums text-muted-foreground"
      >
        {index + 1} / {parts.length}
      </span>
    </div>
  );
}
