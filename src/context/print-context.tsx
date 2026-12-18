import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { flushSync } from "react-dom";
import type { StoryPart } from "../schemas/story-part";

/** What the print layout renders: any story, not only the one being read. */
export type Printable = { title: string; parts: StoryPart[] };

type TPrintContext = {
  /** Story queued for printing; null means "print the story being read". */
  target: Printable | null;
  /** Saves a story as PDF through the browser's print dialog. */
  printStory: (story: Printable) => void;
};

const PrintContext = createContext<TPrintContext | null>(null);

export function usePrint() {
  const context = useContext(PrintContext);
  if (!context) throw new Error("usePrint can only be used within PrintProvider");
  return context;
}

export function PrintProvider({ children }: PropsWithChildren) {
  const [target, setTarget] = useState<Printable | null>(null);

  const printStory = useCallback((story: Printable) => {
    // The print layout must be in the DOM before the dialog opens.
    flushSync(() => setTarget(story));
    window.print();
  }, []);

  useEffect(() => {
    const clear = () => setTarget(null);
    window.addEventListener("afterprint", clear);
    return () => window.removeEventListener("afterprint", clear);
  }, []);

  const value = useMemo(() => ({ target, printStory }), [target, printStory]);
  return <PrintContext.Provider value={value}>{children}</PrintContext.Provider>;
}
