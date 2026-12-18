import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import {
  SETTINGS_STORAGE_KEY,
  getStoredSettings,
  type StorySettings,
} from "../settings";

type TSettingsContext = {
  settings: StorySettings;
  update: <K extends keyof StorySettings>(key: K, value: StorySettings[K]) => void;
};

const SettingsContext = createContext<TSettingsContext | null>(null);

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings can only be used within SettingsProvider");
  return context;
}

export function SettingsProvider({ children }: PropsWithChildren) {
  const [settings, setSettings] = useState<StorySettings>(getStoredSettings);

  const update = useCallback<TSettingsContext["update"]>((key, value) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage unavailable: keep in memory only.
      }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ settings, update }), [settings, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
