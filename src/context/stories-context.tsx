import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import {
  STORIES_STORAGE_KEY,
  loadStories,
  writeStories,
  type SavedStory,
} from "../stories";

type TStoriesContext = {
  /** Saved stories, newest first. */
  stories: SavedStory[];
  save: (story: SavedStory) => void;
  remove: (id: string) => void;
};

const StoriesContext = createContext<TStoriesContext | null>(null);

export function useStories() {
  const context = useContext(StoriesContext);
  if (!context) throw new Error("useStories can only be used within StoriesProvider");
  return context;
}

export function StoriesProvider({ children }: PropsWithChildren) {
  const [stories, setStories] = useState<SavedStory[]>(loadStories);

  // Always merge into what is currently stored so several tabs don't overwrite each other.
  const commit = useCallback((change: (current: SavedStory[]) => SavedStory[]) => {
    const next = writeStories(change(loadStories()).sort((a, b) => b.updatedAt - a.updatedAt));
    setStories(next);
  }, []);

  const save = useCallback(
    (story: SavedStory) => commit((current) => [story, ...current.filter((s) => s.id !== story.id)]),
    [commit],
  );

  const remove = useCallback(
    (id: string) => commit((current) => current.filter((s) => s.id !== id)),
    [commit],
  );

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORIES_STORAGE_KEY || e.key === null) setStories(loadStories());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(() => ({ stories, save, remove }), [stories, save, remove]);
  return <StoriesContext.Provider value={value}>{children}</StoriesContext.Provider>;
}
