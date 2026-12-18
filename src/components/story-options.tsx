import { Download, Square } from "lucide-react";
import { useCallback, useState, type ChangeEvent, type SubmitEvent } from "react";
import { useSessionContext } from "../context/session-context";
import { useStoryContext } from "../context/story-context";
import { useLanguage } from "../context/language-context";
import type { StoryPart } from "../schemas/story-part";
import { Button } from "./button";
import { CustomContinuation } from "./custom-continuation";
import { PendingIndicator } from "./pending-indicator";

/** Set to true to offer the "write my own continuation" popover again. */
const ALLOW_CUSTOM_CONTINUATION = false;

type Choice = "A" | "B" | "C";

type Card = { value: Choice; title: string; description: string };

/** Everything that holds a selection lives here, so `key` resets it when a new part arrives. */
function OptionsForm({ part }: { part: StoryPart }) {
  const { session } = useSessionContext();
  const { send, stop, finish, isPending } = useStoryContext();
  const { t } = useLanguage();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [custom, setCustom] = useState("");
  const [customOpen, setCustomOpen] = useState(false);

  const cards: Card[] = [
    { value: "A", title: part.optionATitle, description: part.optionADescription },
    { value: "B", title: part.optionBTitle, description: part.optionBDescription },
    { value: "C", title: t("finish"), description: part.endingDescription },
  ];

  // Cards and the written continuation are mutually exclusive.
  const handleChoice = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setChoice(e.currentTarget.value as Choice);
    setCustomOpen(false);
    setCustom("");
  }, []);

  const handleCustomOpenChange = useCallback((open: boolean) => {
    setCustomOpen(open);
    if (open) setChoice(null);
  }, []);

  const handleCustomSubmit = useCallback(
    (text: string) => {
      setCustomOpen(false);
      setCustom("");
      send(text);
    },
    [send],
  );

  const canSubmit = choice !== null && !isPending && !!session;

  const handleSubmit = useCallback(
    (e: SubmitEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!canSubmit) return;
      const card = cards.find((c) => c.value === choice);
      if (!card) return;
      if (card.value === "C") finish(card.description);
      else send(`${card.title}. ${card.description}`);
    },
    // `cards` is rebuilt every render from `part` and `t`, both already covered below.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [canSubmit, choice, send, finish, part, t],
  );

  return (
    <form onSubmit={handleSubmit} className="m-auto w-full pb-10 border-t pt-8 bg-muted px-8 mt-8">
      <fieldset disabled={isPending || !session} className="min-w-0">
        <legend className="mb-4 space-y-1">
          <span className="block text-sm font-bold">{t("continueQuestion")}</span>
          <span className="block text-xs text-muted-foreground">{t("continueHint")}</span>
        </legend>
        <div className="grid grid-cols-3 mb-2">
          {cards.map(({ value, title, description }) => (
            <label
              key={value}
              className="first-of-type:rounded-l-xl last-of-type:rounded-r-xl relative flex cursor-pointer items-start gap-3 border border-border bg-card p-2 text-card-foreground has-checked:border-foreground has-checked:ring-1 has-checked:ring-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-default has-disabled:opacity-60"
            >
              <input
                type="radio"
                name="continuation"
                value={value}
                checked={choice === value}
                onChange={handleChoice}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-foreground/50 after:size-2.5 after:scale-0 after:rounded-full after:bg-foreground after:transition peer-checked:border-foreground peer-checked:after:scale-100"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-xs">{title}</span>
                {description && (
                  <span className="block text-xs text-muted-foreground">{description}</span>
                )}
              </span>
              <span
                aria-hidden
                className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted-foreground"
              >
                {value}
              </span>
            </label>
          ))}
        </div>
        {ALLOW_CUSTOM_CONTINUATION && (
          <CustomContinuation
            open={customOpen}
            onOpenChange={handleCustomOpenChange}
            text={custom}
            onTextChange={setCustom}
            onSubmit={handleCustomSubmit}
            disabled={isPending || !session}
          />
        )}
      </fieldset>
      <div className="mt-4 flex items-center justify-between gap-3">
        <PendingIndicator pending={isPending} />
        <div className="flex items-center gap-2">
          {isPending ? (
            <Button type="button" onClick={stop}>
              <Square className="size-4 fill-current" />
              {t("stop")}
            </Button>
          ) : (
            <Button type="submit" disabled={!canSubmit}>
              {t("continue")}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}

export function StoryOptions() {
  const { current, finished, index, parts } = useStoryContext();
  const { t } = useLanguage();

  if (!current) return;

  // Only the latest part offers choices; older ones are read-only.
  if (index !== parts.length - 1) return;

  if (finished) {
    return (
      <section className="max-w-4xl m-auto flex justify-center pb-10">
        <Button onClick={() => window.print()}>
          <Download className="size-4" />
          {t("download")}
        </Button>
      </section>
    );
  }

  return <OptionsForm key={parts.length} part={current} />;
}
