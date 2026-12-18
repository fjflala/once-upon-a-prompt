import type { Page } from "@playwright/test";

export type MockOptions = {
  /** How long each prompt takes, so the loading state can be observed. */
  delayMs?: number;
};

/**
 * Installs a fake Chrome built-in `LanguageModel` (and a stubbed `window.print`) before the app loads.
 * Every prompt is recorded in `window.__prompts`; `window.__printCalls` counts print requests.
 */
export async function installMocks(page: Page, { delayMs = 700 }: MockOptions = {}) {
  await page.addInitScript((delay: number) => {
    const w = window as any;
    w.__prompts = [];
    w.__printCalls = 0;
    w.print = () => {
      w.__printCalls += 1;
    };

    let part = 0;
    const ordinal = ["First", "Second", "Third", "Fourth", "Fifth"];

    const reply = (schema: any) => {
      const props = schema?.properties ?? {};
      if ("optionATitle" in props) {
        const n = part++;
        const name = ordinal[n] ?? `Part ${n + 1}`;
        const body = {
          story: `${name} part: the lighthouse keeper opened door number ${n + 1} and the sea fell silent.\n\nBehind it, staircase ${n + 1} led down toward a strange green light.`,
          optionATitle: `Go down staircase ${n + 1}`,
          optionADescription: `Descend toward the green light of stretch ${n + 1}.`,
          optionBTitle: `Close door ${n + 1}`,
          optionBDescription: `Wait for dawn before stretch ${n + 1}.`,
          endingDescription: `The keeper decides to stay in light ${n + 1} forever.`,
        };
        return "title" in props ? { title: "The Keeper and the Door", ...body } : body;
      }
      return { story: "And so it all ended, with a calm sea and the lamp still lit." };
    };

    const session = {
      async prompt(text: string, options: { responseConstraint?: unknown; signal?: AbortSignal } = {}) {
        const { responseConstraint, signal } = options;
        w.__prompts.push({ text, responseConstraint });
        await new Promise<void>((resolve, reject) => {
          if (signal?.aborted) return reject(new DOMException("Aborted", "AbortError"));
          const timer = setTimeout(resolve, delay);
          signal?.addEventListener("abort", () => {
            clearTimeout(timer);
            reject(new DOMException("Aborted", "AbortError"));
          });
        });
        return JSON.stringify(reply(responseConstraint));
      },
      destroy() {},
    };

    w.LanguageModel = {
      availability: async () => "available",
      create: async () => session,
    };
  }, delayMs);
}

/** English UI and a clean storage for every test. */
export async function resetApp(page: Page) {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("e2e-seeded")) {
      localStorage.clear();
      sessionStorage.setItem("e2e-seeded", "1");
    }
    localStorage.setItem("language", "en");
  });
}
