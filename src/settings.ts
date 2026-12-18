export const TONES = ["funny", "dark", "adventurous", "romantic", "whimsical"] as const;
export const GENRES = ["fantasy", "scifi", "mystery", "horror", "adventure"] as const;
export const AGES = ["children", "teens", "adults"] as const;

export type Tone = (typeof TONES)[number];
export type Genre = (typeof GENRES)[number];
export type Age = (typeof AGES)[number];

// An empty string means "no preference".
export type StorySettings = { tone: Tone | ""; genre: Genre | ""; age: Age | "" };

export const DEFAULT_SETTINGS: StorySettings = { tone: "", genre: "", age: "" };
export const SETTINGS_STORAGE_KEY = "story-settings";

const PROMPT_WORDS = {
  scifi: "science fiction",
  children: "children (ages 5-9): simple words, gentle themes",
  teens: "teenagers (ages 13-17)",
  adults: "adults: mature themes are allowed",
} as const;

const word = (v: string) => PROMPT_WORDS[v as keyof typeof PROMPT_WORDS] ?? v;

export function getStoredSettings(): StorySettings {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) ?? "null");
    return {
      tone: (TONES as readonly string[]).includes(raw?.tone) ? raw.tone : "",
      genre: (GENRES as readonly string[]).includes(raw?.genre) ? raw.genre : "",
      age: (AGES as readonly string[]).includes(raw?.age) ? raw.age : "",
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Instructions prepended to the first message of a story. Empty if nothing is set. */
export function settingsPrompt({ tone, genre, age }: StorySettings): string {
  const lines = [
    tone && `- Tone: ${word(tone)}`,
    genre && `- Genre: ${word(genre)}`,
    age && `- Target audience: ${word(age)}`,
  ].filter(Boolean);
  if (!lines.length) return "";
  return `Follow these style settings for the whole story:\n${lines.join("\n")}`;
}
