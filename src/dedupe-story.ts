const MIN_SENTENCE_LENGTH = 25;

const normalize = (text: string) => text.trim().replace(/\s+/g, " ").toLowerCase();

const splitSentences = (paragraph: string) => paragraph.split(/(?<=[.!?…»"”])\s+/);

/**
 * Drops sentences the model repeated from earlier parts of the story.
 * Falls back to the original text if nothing would be left.
 */
export function removeRepeatedText(story: string, previousParts: string[]): string {
  if (previousParts.length === 0) return story;

  const seen = new Set(
    previousParts.flatMap((part) => part.split(/\n{2,}/).flatMap(splitSentences)).map(normalize),
  );

  const paragraphs = story
    .split(/\n{2,}/)
    .map((paragraph) =>
      splitSentences(paragraph)
        .filter((sentence) => {
          const key = normalize(sentence);
          return key.length < MIN_SENTENCE_LENGTH || !seen.has(key);
        })
        .join(" ")
        .trim(),
    )
    .filter(Boolean);

  return paragraphs.length > 0 ? paragraphs.join("\n\n") : story;
}
