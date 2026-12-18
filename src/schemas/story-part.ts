import { z } from "zod";

export const StoryPartSchema = z.object({
  story: z.string().describe("Story text in Markdown. Separate paragraphs with a blank line."),
  optionATitle: z.string().describe("Short title of continuation A, plain text, maximum 5 words."),
  optionADescription: z
    .string()
    .describe("One sentence describing continuation A, maximum 15 words."),
  optionBTitle: z.string().describe("Short title of continuation B, plain text, maximum 5 words."),
  optionBDescription: z
    .string()
    .describe("One sentence describing continuation B, maximum 15 words."),
  endingDescription: z
    .string()
    .describe("One sentence describing a possible ending for the story, maximum 15 words."),
});

// Only the first part also asks for the title of the story (title first, so it is written before the story).
export const FirstStoryPartSchema = z.object({
  title: z.string().describe("Short title of the whole story, plain text, maximum 6 words."),
  ...StoryPartSchema.shape,
});

// The closing part has no options.
export const StoryEndingSchema = z.object({
  story: z
    .string()
    .describe("Closing of the story in Markdown. Separate paragraphs with a blank line."),
});

export type StoryPart = z.infer<typeof StoryPartSchema> & {
  final?: boolean;
  /** The message that produced this part; lets a saved story rebuild the model's context. */
  prompt?: string;
};
