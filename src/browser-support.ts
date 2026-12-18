export type LanguageModelSupport = { supported: boolean; status: string };

/** Checks that the built-in language model (Prompt API) exists and is usable in this browser. */
export async function checkLanguageModelSupport(): Promise<LanguageModelSupport> {
  // 1. The interface must exist in the browser.
  if (typeof LanguageModel === "undefined") {
    return { supported: false, status: "api-not-found" };
  }

  try {
    // 2. Real availability of the model (Brave, for instance, may report 'unavailable' or throw).
    const availability = await LanguageModel.availability();

    // Possible values: 'unavailable' | 'downloadable' | 'downloading' | 'available'
    if (availability === "unavailable") {
      return { supported: false, status: availability };
    }

    return { supported: true, status: availability };
  } catch {
    // Internal errors such as "The feature flag gating model execution was disabled".
    return { supported: false, status: "error" };
  }
}

/** Browsers that ship the built-in language model, with where to get them. */
export const SUPPORTED_BROWSERS = [
  { id: "chrome", name: "Google Chrome", url: "https://www.google.com/chrome/" },
  { id: "edge", name: "Microsoft Edge", url: "https://www.microsoft.com/edge/download" },
] as const;

export type SupportedBrowserId = (typeof SUPPORTED_BROWSERS)[number]["id"];
