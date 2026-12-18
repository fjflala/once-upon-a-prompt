import Markdown from "react-markdown";
import { useStoryContext } from "../context/story-context";
import { useLanguage } from "../context/language-context";
import { usePrint } from "../context/print-context";

// Only visible when printing / saving as PDF (see @media print in index.css).
export function PrintStory() {
  const { parts, title, finished } = useStoryContext();
  const { target } = usePrint();
  const { t } = useLanguage();

  // A story picked from the drawer wins over the one being read.
  const story = target ?? (finished ? { title, parts } : null);
  if (!story) return;

  const isComplete = !!story.parts[story.parts.length - 1]?.final;

  return (
    <div id="print-story" className="hidden print:block">
      <h1 className="text-xl text-left mb-10">{story.title || t("title")}</h1>
      <div className="prose prose-lg max-w-none">
        {story.parts.map((part, i) => (
          <Markdown key={i}>{part.story}</Markdown>
        ))}
      </div>
      {isComplete && <p className="text-center font-parisienne text-3xl mt-10">{t("theEnd")}</p>}
    </div>
  );
}
