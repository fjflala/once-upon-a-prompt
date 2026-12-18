import Markdown from "react-markdown";
import { useStoryContext } from "../context/story-context";
import { useLanguage } from "../context/language-context";

const PROSE =
  "prose prose-lg sm:prose-xl dark:prose-invert [--tw-prose-body:var(--foreground)] [--tw-prose-invert-body:var(--foreground)]";

export function Story() {
  const { viewed, index } = useStoryContext();
  const { t } = useLanguage();

  if (!viewed) return;

  return (
    <article
      key={index}
      className={`animate-fade-in-up px-20 sm:px-28 pt-6 sm:pt-10 pb-6 text-lg sm:text-xl max-w-4xl m-auto space-y-4 ${PROSE}`}
    >
      <Markdown>{viewed.story}</Markdown>
      {viewed.final && <p className="text-center font-parisienne text-3xl">{t("theEnd")}</p>}
    </article>
  );
}
