import { isLanguage, type Language } from "./i18n";
import { AGES, GENRES, TONES, type StorySettings } from "./settings";
import type { StoryPart } from "./schemas/story-part";

export const STORIES_STORAGE_KEY = "stories:v1";
/** Oldest stories are dropped beyond this many (localStorage is ~5 MB). */
export const MAX_STORIES = 50;

export type SavedStory = {
  id: string;
  title: string;
  parts: StoryPart[];
  finished: boolean;
  language: Language;
  settings: StorySettings;
  createdAt: number;
  updatedAt: number;
};

const pick = <T extends string>(list: readonly T[], v: unknown): T | "" =>
  list.includes(v as T) ? (v as T) : "";

const str = (v: unknown) => (typeof v === "string" ? v : undefined);

function parsePart(raw: any): StoryPart | null {
  if (typeof raw?.story !== "string") return null;
  const part: StoryPart = {
    story: raw.story,
    // Stories saved before titles/descriptions existed only had optionA / optionB.
    optionATitle: str(raw.optionATitle) ?? str(raw.optionA) ?? "",
    optionADescription: str(raw.optionADescription) ?? "",
    optionBTitle: str(raw.optionBTitle) ?? str(raw.optionB) ?? "",
    optionBDescription: str(raw.optionBDescription) ?? "",
    endingDescription: str(raw.endingDescription) ?? "",
  };
  if (raw.final === true) part.final = true;
  if (typeof raw.prompt === "string") part.prompt = raw.prompt;
  return part;
}

/** Validates untrusted JSON from storage; returns null for malformed entries. */
function parseStory(raw: any): SavedStory | null {
  if (typeof raw?.id !== "string" || !Array.isArray(raw.parts) || !isLanguage(raw.language)) {
    return null;
  }
  const parts = raw.parts.map(parsePart);
  if (!parts.length || parts.some((p: StoryPart | null) => !p)) return null;
  const createdAt = Number(raw.createdAt) || Date.now();
  return {
    id: raw.id,
    title: typeof raw.title === "string" ? raw.title : "",
    parts: parts as StoryPart[],
    finished: !!parts[parts.length - 1].final,
    language: raw.language,
    settings: {
      tone: pick(TONES, raw.settings?.tone),
      genre: pick(GENRES, raw.settings?.genre),
      age: pick(AGES, raw.settings?.age),
    },
    createdAt,
    updatedAt: Number(raw.updatedAt) || createdAt,
  };
}

/** Saved stories, newest first. Never throws. */
export function loadStories(): SavedStory[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORIES_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .map(parseStory)
      .filter((s): s is SavedStory => !!s)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

/** Writes the list, dropping the oldest stories if the quota is exceeded. Returns what was kept. */
export function writeStories(stories: SavedStory[]): SavedStory[] {
  let list = stories.slice(0, MAX_STORIES);
  while (list.length) {
    try {
      localStorage.setItem(STORIES_STORAGE_KEY, JSON.stringify(list));
      return list;
    } catch {
      // Quota exceeded or storage unavailable: drop the oldest and retry.
      list = list.slice(0, -1);
    }
  }
  try {
    localStorage.removeItem(STORIES_STORAGE_KEY);
  } catch {
    // Storage unavailable: stories live in memory only.
  }
  return list;
}

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
