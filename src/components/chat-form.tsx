import { Send, SlidersVertical, Square } from "lucide-react";
import {
  useCallback,
  useState,
  useSyncExternalStore,
  type SubmitEvent,
  type TransitionEvent,
} from "react";
import { useSessionContext } from "../context/session-context";
import { useStoryContext } from "../context/story-context";
import { useLanguage } from "../context/language-context";
import { IconButton } from "./icon-button";
import { PendingIndicator } from "./pending-indicator";
import { MessageField } from "./message-field";
import { SettingsPanel } from "./settings-panel";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const getReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;

export function ChatForm() {
  const { session } = useSessionContext();
  const { send, stop, isPending, parts, storyId } = useStoryContext();
  const { t } = useLanguage();
  const hasStory = parts.length > 0;
  // With reduced motion there is no (reliable) transitionend, so the form goes away right away.
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion);
  // The form is unmounted once its exit transition ends. Remembering *which* story it ended for
  // makes it show again by itself when a new story starts, with no effect to reset the state.
  const [hiddenForStory, setHiddenForStory] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [canSend, setCanSend] = useState(false);
  const removed = hasStory && (reducedMotion || (storyId !== null && hiddenForStory === storyId));

  const handleFormSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      const message = event.currentTarget.message.value.trim();
      if (!message) return;
      send(message);
    },
    [send],
  );

  const handleTransitionEnd = useCallback(
    (e: TransitionEvent<HTMLElement>) => {
      if (hasStory && e.target === e.currentTarget) setHiddenForStory(storyId);
    },
    [hasStory, storyId],
  );

  const toggleSettings = useCallback(() => setShowSettings((v) => !v), []);

  if (!session || removed) return;

  return (
    <section
      onTransitionEnd={handleTransitionEnd}
      inert={hasStory}
      className={`w-full grid transition-[grid-template-rows,opacity] duration-500 ease-in-out ${
        hasStory ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
      }`}
    >
      <div className="overflow-hidden min-h-0">
        <div className="w-full p-4 sm:p-10 flex flex-col items-center gap-8">
          <h1 className="font-parisienne text-4xl sm:text-5xl text-center">{t("title")}</h1>
          <form
            onSubmit={handleFormSubmit}
            className="w-full max-w-2xl shadow rounded-xl border border-border bg-card p-4 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring"
          >
            <MessageField disabled={isPending} onContentChange={setCanSend} />
            <div className="flex justify-between">
              <IconButton
                type="button"
                id="story-settings-toggle"
                aria-label={t("settings")}
                tooltipAlign="start"
                aria-expanded={showSettings}
                aria-controls="story-settings"
                onClick={toggleSettings}
              >
                <SlidersVertical className="size-4" />
              </IconButton>
              <PendingIndicator pending={isPending} className="flex-1" />
              {isPending ? (
                <IconButton type="button" aria-label={t("stop")} tooltipAlign="end" onClick={stop}>
                  <Square className="size-4 fill-current" />
                </IconButton>
              ) : (
                <IconButton type="submit" aria-label={t("send")} tooltipAlign="end" disabled={!canSend}>
                  <Send className="size-4" />
                </IconButton>
              )}
            </div>
            <SettingsPanel
              id="story-settings"
              labelledBy="story-settings-toggle"
              expanded={showSettings}
            />
          </form>
        </div>
      </div>
    </section>
  );
}
