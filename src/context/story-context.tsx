import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useTransition,
  type PropsWithChildren,
} from "react";
import { FirstStoryPartSchema, StoryEndingSchema, StoryPartSchema, type StoryPart } from "../schemas/story-part";
import z from "zod";
import { useSessionContext, type HistoryTurn } from "./session-context";
import { useStories } from "./stories-context";
import { newId, type SavedStory } from "../stories";
import { useLanguage } from "./language-context";
import { useSettings } from "./settings-context";
import { removeRepeatedText } from "../dedupe-story";
import { LANGUAGES, type Language } from "../i18n";
import { settingsPrompt, type StorySettings } from "../settings";

type TStoryContext = {
  parts: StoryPart[];
  title: string;
  isPending: boolean;
  send: (message: string) => void;
  /** Aborts the prompt in flight, if any. */
  stop: () => void;
  /** Closes the story; `description` is a suggested ending to write. */
  finish: (description?: string) => void;
  finished: boolean;
  /** Id of the saved story being read or written, if any. */
  storyId: string | null;
  /** Opens a saved story; an unfinished one gets a model session that remembers it. */
  load: (story: SavedStory) => void;
  /** Clears the story (parts, title, position) so a new one can begin. */
  reset: () => void;
  /** Index of the part being read. */
  index: number;
  goTo: (index: number) => void;
  /** The part being read. */
  viewed?: StoryPart;
  /** The most recent part (the one that offers the options). */
  current?: StoryPart;
};

export const StoryContext = createContext<TStoryContext>({
  parts: [],
  title: "",
  isPending: false,
  send(_message) {},
  stop() {},
  finish(_description) {},
  finished: false,
  storyId: null,
  load() {},
  reset() {},
  index: 0,
  goTo() {},
});

export function useStoryContext() {
  const context = useContext(StoryContext);
  if (!context) {
    throw new Error("useStoryContext can only be used within StoryProvider");
  }

  return context;
}

type Meta = { id: string; createdAt: number; language: Language; settings: StorySettings };

/** Rebuilds the conversation the model had, from the prompts stored with each part. */
function buildHistory(parts: StoryPart[], title: string): HistoryTurn[] {
  return parts.flatMap((part, i): HistoryTurn[] => {
    if (!part.prompt) return [];
    const { story, optionATitle, optionADescription, optionBTitle, optionBDescription, endingDescription } = part;
    const body = part.final
      ? { story }
      : { story, optionATitle, optionADescription, optionBTitle, optionBDescription, endingDescription };
    // The first reply also carried the title, as its schema asked for it.
    const reply = i === 0 ? { title, ...body } : body;
    return [
      { role: "user", content: part.prompt },
      { role: "assistant", content: JSON.stringify(reply) },
    ];
  });
}

export function StoryProvider({ children }: PropsWithChildren) {
  const { session, startSession, resetSession } = useSessionContext();
  const { save } = useStories();
  const { t, language } = useLanguage();
  const { settings } = useSettings();
  const [parts, setParts] = useState<StoryPart[]>([]);
  const [title, setTitle] = useState("");
  const [index, setIndex] = useState(0);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [isPending, startTransition] = useTransition();
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => abortRef.current?.abort(), []);

  // Prompts the model; resolves to null when the user stopped it.
  const runPrompt = useCallback(
    async (prompt: string, schema: z.ZodType): Promise<string | null> => {
      if (!session) throw new Error(t("sessionNotInitialized"));
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        return await session.prompt(prompt, {
          responseConstraint: z.toJSONSchema(schema),
          signal: controller.signal,
        });
      } catch (err) {
        if (controller.signal.aborted) return null;
        throw err;
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [session, t],
  );

  // Adds a part, shows it and saves the story in the browser.
  const append = useCallback(
    (part: StoryPart, nextTitle: string, nextMeta: Meta) => {
      const next = [...parts, part];
      setParts(next);
      setIndex(next.length - 1);
      setTitle(nextTitle);
      setMeta(nextMeta);
      save({
        ...nextMeta,
        title: nextTitle,
        parts: next,
        finished: !!part.final,
        updatedAt: Date.now(),
      });
    },
    [parts, save],
  );

  const send = useCallback(
    (message: string) => {
      startTransition(async () => {
        const isFirst = parts.length === 0;
        // Settings are read when a story begins; they travel with the first message only.
        // The first response also carries the title of the story (see FirstStoryPartSchema).
        const preamble = isFirst ? [settingsPrompt(settings)] : [];
        // Later parts say explicitly to write only what comes next; small models tend to re-tell the story otherwise.
        const followUp = isFirst ? [] : [`${message}\n\nContinue the story with only the new part. Do not repeat any earlier text.`];
        const prompt = [...preamble, ...(isFirst ? [message] : followUp)].filter(Boolean).join("\n\n");
        const schema = isFirst ? FirstStoryPartSchema : StoryPartSchema;
        const result = await runPrompt(prompt, schema);
        if (result === null) return;
        const { title: generatedTitle, ...fields } = FirstStoryPartSchema.partial({ title: true }).parse(
          JSON.parse(result),
        );
        const part = {
          ...fields,
          story: removeRepeatedText(
            fields.story,
            parts.map((p) => p.story),
          ),
          prompt,
        };
        append(
          part,
          isFirst ? generatedTitle?.trim() || message.trim() : title,
          meta ?? { id: newId(), createdAt: Date.now(), language, settings },
        );
      });
    },
    [runPrompt, parts, settings, language, title, meta, append],
  );

  const finish = useCallback(
    (description?: string) => {
      startTransition(async () => {
        if (!meta) throw new Error(t("sessionNotInitialized"));
        const suggested = description?.trim() ? ` Write this ending: ${description.trim()}` : "";
        const prompt = `Write a satisfying ending for the story in ${LANGUAGES[meta.language].name}: resolve the open threads and close it. This is the last part, so do not offer any options.${suggested}`;
        const result = await runPrompt(prompt, StoryEndingSchema);
        if (result === null) return;
        const { story } = StoryEndingSchema.parse(JSON.parse(result));
        append(
          {
            story: removeRepeatedText(story, parts.map((p) => p.story)),
            optionATitle: "",
            optionADescription: "",
            optionBTitle: "",
            optionBDescription: "",
            endingDescription: "",
            final: true,
            prompt,
          },
          title,
          meta,
        );
      });
    },
    [runPrompt, meta, title, t, append, parts],
  );

  const load = useCallback(
    (saved: SavedStory) => {
      resetSession();
      setParts(saved.parts);
      setTitle(saved.title);
      setMeta({
        id: saved.id,
        createdAt: saved.createdAt,
        language: saved.language,
        settings: saved.settings,
      });
      setIndex(saved.finished ? 0 : saved.parts.length - 1);
      // A finished story is only read; an unfinished one continues with its context restored.
      if (!saved.finished) {
        startSession({ language: saved.language, history: buildHistory(saved.parts, saved.title) });
      }
    },
    [resetSession, startSession],
  );

  const goTo = useCallback(
    (next: number) => setIndex(Math.min(Math.max(next, 0), parts.length - 1)),
    [parts.length],
  );

  const reset = useCallback(() => {
    setParts([]);
    setTitle("");
    setIndex(0);
    setMeta(null);
  }, []);

  const current = parts[parts.length - 1];
  const viewed = parts[index];
  const finished = !!current?.final;

  const value = useMemo(
    () => ({ parts, title, send, stop, finish, finished, storyId: meta?.id ?? null, load, reset, isPending, index, goTo, viewed, current }),
    [parts, title, send, stop, finish, finished, meta, load, reset, isPending, index, goTo, viewed, current],
  );

  return <StoryContext.Provider value={value}>{children}</StoryContext.Provider>;
}
