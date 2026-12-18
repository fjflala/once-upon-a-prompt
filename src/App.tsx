import { ChatForm } from "./components/chat-form";
import { InitSession } from "./components/init-session";
import { Story } from "./components/story";
import { StoryOptions } from "./components/story-options";
import { LanguageProvider } from "./context/language-context";
import { SessionProvider } from "./context/session-context";
import { SettingsProvider } from "./context/settings-context";
import { PrintStory } from "./components/print-story";
import { TooltipProvider } from "./components/tooltip";
import { ThemeToggle } from "./components/theme-toggle";
import { LanguageMenu } from "./components/language-menu";
import { NewStoryButton } from "./components/new-story-button";
import { StoriesProvider } from "./context/stories-context";
import { StoryNavigation } from "./components/story-navigation";
import { StoryPageCount } from "./components/story-page-count";
import { StoriesDrawer } from "./components/stories-drawer";
import { StoryProvider } from "./context/story-context";
import { PrintProvider } from "./context/print-context";

function App() {
  return (
    <TooltipProvider>
      <LanguageProvider>
        <SettingsProvider>
          <SessionProvider>
            <StoriesProvider>
              <StoryProvider>
                <PrintProvider>
                  <StoriesDrawer />
                  <div className="fixed top-4 right-4 z-10 flex gap-2 print:hidden">
                    <NewStoryButton />
                    <LanguageMenu />
                    <ThemeToggle />
                  </div>
                  <StoryPageCount />
                  <StoryNavigation />
                  <PrintStory />
                  <main className="h-dvh flex flex-col items-center justify-center pt-20 print:hidden">
                    <InitSession />
                    <ChatForm />
                    {/* The scroll container runs up under the header (-mt-20 / pt-20) so the text fades out behind it. */}
                    <div className="scroll-fade -mt-4 min-h-0 w-full flex-1 overflow-y-auto pt-20 empty:hidden">
                      <Story />
                      <StoryOptions />
                    </div>
                  </main>
                </PrintProvider>
              </StoryProvider>
            </StoriesProvider>
          </SessionProvider>
        </SettingsProvider>
      </LanguageProvider>
    </TooltipProvider>
  );
}

export default App;
