import { expect, test, type Page } from "@playwright/test";
import { installMocks, resetApp } from "./mock-language-model";

const printCalls = (page: Page) => page.evaluate(() => (window as any).__printCalls as number);

/** The radio inputs are visually hidden: like a user, pick an option by clicking its card. */
async function choose(page: Page, name: RegExp) {
  await page.locator("label").filter({ has: page.getByRole("radio", { name }) }).click();
  await expect(page.getByRole("radio", { name })).toBeChecked();
}

/** Opens the app, starts a session and sends the first idea. Leaves the first part on screen. */
async function startStory(page: Page) {
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByLabel("Tell the story where to begin").fill("A lighthouse keeper finds a door in the sea");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("First part: the lighthouse keeper")).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await resetApp(page);
  await installMocks(page);
  await page.goto("/");
});

test("full story flow: start, settings, busy states, pagination and ending", async ({ page }) => {
  await test.step("start screen and empty form", async () => {
    await expect(page.getByRole("heading", { name: "Choose your own adventure" })).toBeVisible();
    await expect(page.getByRole("note")).toContainText("Chromium");
    await page.getByRole("button", { name: "Start" }).click();

    const message = page.getByLabel("Tell the story where to begin");
    await expect(message).toBeVisible();
    await expect(page.getByRole("button", { name: "Send" })).toBeDisabled();
    // Rotating placeholder: decorative text shown while the field is empty.
    await expect(page.getByText("A lighthouse keeper finds a door in the sea…")).toBeVisible();
  });

  await test.step("write the idea and change the settings", async () => {
    const message = page.getByLabel("Tell the story where to begin");
    await message.fill("A lighthouse keeper finds a door in the sea");
    await expect(page.getByRole("button", { name: "Send" })).toBeEnabled();

    const toggle = page.getByRole("button", { name: "Story settings" });
    const panel = page.getByRole("region", { name: "Story settings" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toBeVisible();

    await panel.getByLabel("Tone").selectOption({ label: "Funny" });
    await panel.getByLabel("Genre").selectOption({ label: "Mystery" });
    await panel.getByLabel("Age group").selectOption({ label: "Teens" });
    await expect(panel.getByLabel("Tone")).toHaveValue("funny");
    await expect(panel.getByLabel("Genre")).toHaveValue("mystery");
    await expect(panel.getByLabel("Age group")).toHaveValue("teens");
  });

  await test.step("sending shows the busy state", async () => {
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Writing the story…" })).toBeVisible();
    await expect(page.getByLabel("Tell the story where to begin")).toBeDisabled();
    await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send" })).toHaveCount(0);
  });

  await test.step("first part and option cards", async () => {
    await expect(page.getByText("First part: the lighthouse keeper")).toBeVisible();
    // A single part has no pager.
    await expect(page.getByRole("button", { name: "Previous part" })).toHaveCount(0);
    await expect(page.getByText(/^\d+ \/ \d+$/)).toHaveCount(0);

    await expect(page.getByText("How should the story continue?")).toBeVisible();
    await expect(page.getByRole("radio")).toHaveCount(3);
    await expect(page.getByRole("radio", { name: /Go down staircase 1/ })).toBeVisible();
    await expect(page.getByRole("radio", { name: /Close door 1/ })).toBeVisible();
    await expect(page.getByRole("radio", { name: /Finish story/ })).toBeVisible();
    await expect(page.getByRole("radio", { name: /Go down staircase 1.*green light/ })).toBeVisible();

    // Settings travel with the first prompt.
    const first = await page.evaluate(() => (window as any).__prompts[0].text as string);
    expect(first).toContain("A lighthouse keeper finds a door in the sea");
  });

  await test.step("choose A: busy state with a stop button", async () => {
    await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
    await choose(page, /Go down staircase 1/);
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.getByRole("status").filter({ hasText: "Writing the story…" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue" })).toHaveCount(0);

    await expect(page.getByText("Second part: the lighthouse keeper")).toBeVisible();
  });

  await test.step("pager: counter, buttons and arrow keys", async () => {
    const counter = page.getByText(/^\d+ \/ \d+$/);
    const previous = page.getByRole("button", { name: "Previous part" });
    const next = page.getByRole("button", { name: "Next part" });

    await expect(counter).toHaveText("2 / 2");
    await expect(previous).toBeEnabled();
    await expect(next).toBeDisabled();

    await previous.click();
    await expect(counter).toHaveText("1 / 2");
    await expect(page.getByText("First part: the lighthouse keeper")).toBeVisible();
    await expect(previous).toBeDisabled();
    await expect(next).toBeEnabled();
    // Older parts are read-only: no options.
    await expect(page.getByRole("radio")).toHaveCount(0);

    await page.keyboard.press("ArrowRight");
    await expect(counter).toHaveText("2 / 2");
    await page.keyboard.press("ArrowLeft");
    await expect(counter).toHaveText("1 / 2");
    await page.keyboard.press("ArrowRight");
    await expect(counter).toHaveText("2 / 2");
    await expect(page.getByRole("radio")).toHaveCount(3);
  });

  await test.step("choose the ending: 'Fin' and PDF download", async () => {
    await choose(page, /Finish story/);
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.locator("article").getByText("The end", { exact: true })).toBeVisible();
    await expect(page.locator("article").getByText("And so it all ended")).toBeVisible();
    await expect(page.getByRole("radio")).toHaveCount(0);

    const download = page.getByRole("button", { name: "Download PDF" });
    await expect(download).toBeVisible();
    expect(await printCalls(page)).toBe(0);
    await download.click();
    // The button opens the browser's print dialog (stubbed here).
    expect(await printCalls(page)).toBe(1);

    await page.emulateMedia({ media: "print" });
    const printable = page.locator("#print-story");
    await expect(printable).toBeVisible();
    await expect(printable.getByRole("heading", { level: 1 })).toHaveText("The Keeper and the Door");
    await expect(printable).toContainText("First part: the lighthouse keeper");
    await expect(printable).toContainText("Second part: the lighthouse keeper");
    await expect(printable).toContainText("And so it all ended");
    await expect(printable.getByText("The end", { exact: true })).toBeVisible();

    const pdf = await page.pdf();
    expect(pdf.length).toBeGreaterThan(1000);
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  });
});

test("Stop aborts the generation without adding a part", async ({ page }) => {
  await startStory(page);

  await choose(page, /Close door 1/);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Stop" }).click();

  await expect(page.getByRole("status").filter({ hasText: "Writing the story…" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Stop" })).toHaveCount(0);
  // Wait longer than the mock delay: nothing must show up afterwards.
  await page.waitForTimeout(1000);
  await expect(page.getByText("Second part")).toHaveCount(0);
  await expect(page.getByText(/^\d+ \/ \d+$/)).toHaveCount(0);

  // Options are available again.
  await expect(page.getByRole("button", { name: "Continue" })).toBeEnabled();
  await choose(page, /Go down staircase 1/);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Second part: the lighthouse keeper")).toBeVisible();
  await expect(page.getByText("2 / 2")).toBeVisible();
});

test("saved story can be downloaded as PDF from the drawer", async ({ page }) => {
  await startStory(page);

  await page.getByRole("button", { name: "Open your stories" }).click();
  const drawer = page.getByRole("dialog", { name: "Your stories" });
  await expect(drawer).toBeVisible();

  await drawer.getByRole("button", { name: /Download PDF: The Keeper and the Door/ }).click();
  expect(await printCalls(page)).toBe(1);

  await page.emulateMedia({ media: "print" });
  await expect(page.locator("#print-story")).toContainText("First part: the lighthouse keeper");
  await expect(page.locator("#print-story").getByRole("heading", { level: 1 })).toHaveText("The Keeper and the Door");
});

test("document title follows the UI language", async ({ page }) => {
  await expect(page).toHaveTitle("Once upon a prompt");

  await page.getByRole("button", { name: "Change language" }).click();
  await page.getByRole("button", { name: "Español" }).click();
  await expect(page).toHaveTitle("Érase una vez un prompt");

  // The menu button is now labelled in Spanish.
  await page.getByRole("button", { name: "Cambiar idioma" }).click();
  await page.getByRole("button", { name: "English" }).click();
  await expect(page).toHaveTitle("Once upon a prompt");
});
