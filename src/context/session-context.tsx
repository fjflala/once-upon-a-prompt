import {
  createContext,
  useCallback,
  useContext,
  useState,
  useTransition,
  type PropsWithChildren,
} from "react";
import SYSTEM_PROMPT from "../prompts/SYSTEM.md?raw";
import { LANGUAGES, type Language } from "../i18n";
import { useLanguage } from "./language-context";

/** Earlier turns of a saved story, replayed so the model keeps its context. */
export type HistoryTurn = { role: "user" | "assistant"; content: string };

type StartOptions = { language?: Language; history?: HistoryTurn[] };

// If the full history doesn't fit the model's context, retry with only the latest turns.
const FALLBACK_HISTORY_TURNS = 6;

type TSessionContext = {
  session: LanguageModel | null;
  /** Starts a session, optionally in a given language and resuming from saved history. */
  startSession: (options?: StartOptions) => void;
  /** Destroys the current session and returns to the start screen. */
  resetSession: () => void;
  isPending: boolean;
};

export const SessionContext = createContext<TSessionContext>({
  session: null,
  startSession() {},
  resetSession() {},
  isPending: false,
});

export function useSessionContext() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSessionContext can only be used within SessionProvider");
  }

  return context;
}

export const SessionProvider = ({ children }: PropsWithChildren) => {
  const [session, setSession] = useState<LanguageModel | null>(null);
  const [isPending, startTransition] = useTransition();
  const { language, t } = useLanguage();

  const startSession = useCallback(
    (options?: StartOptions) => {
      const lang = options?.language ?? language;
      const history = options?.history ?? [];
      const create = (turns: HistoryTurn[]) =>
        LanguageModel.create({
          expectedInputs: [{ type: "text", languages: [...new Set(["en", lang])] }],
          expectedOutputs: [{ type: "text", languages: [lang] }],
          initialPrompts: [
            {
              role: "system",
              content: `${SYSTEM_PROMPT}\n\n# Language\n\nWrite the story and both options in ${LANGUAGES[lang].name}, whatever language the user writes in.`,
            },
            ...turns,
          ],
        });
      startTransition(async () => {
        try {
          let newSession: LanguageModel;
          try {
            newSession = await create(history);
          } catch (err) {
            if (history.length <= FALLBACK_HISTORY_TURNS) throw err;
            newSession = await create(history.slice(-FALLBACK_HISTORY_TURNS));
          }
          setSession(newSession);
        } catch (err: any) {
          throw new Error(t("sessionError"), { cause: err });
        }
      });
    },
    [language, t],
  );

  const resetSession = useCallback(() => {
    setSession((current) => {
      current?.destroy();
      return null;
    });
  }, []);

  return (
    <SessionContext.Provider value={{ session, startSession, resetSession, isPending }}>
      {children}
    </SessionContext.Provider>
  );
};
