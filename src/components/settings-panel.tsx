import { useLanguage } from "../context/language-context";
import { useSettings } from "../context/settings-context";
import { AGES, GENRES, TONES, type StorySettings } from "../settings";
import type { TranslationKey } from "../i18n";
import { Select } from "./select";

const FIELDS = [
  { key: "tone", values: TONES, label: "tone" },
  { key: "genre", values: GENRES, label: "genre" },
  { key: "age", values: AGES, label: "age" },
] as const satisfies readonly { key: keyof StorySettings; values: readonly string[]; label: TranslationKey }[];

type SettingsPanelProps = {
  id: string;
  /** Id of the button that expands/collapses the panel; names the region. */
  labelledBy: string;
  expanded: boolean;
};

export function SettingsPanel({ id, labelledBy, expanded }: SettingsPanelProps) {
  const { settings, update } = useSettings();
  const { t } = useLanguage();

  // Always rendered (and hidden when collapsed) so the toggle's aria-controls points to a real element.
  return (
    <div
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      hidden={!expanded}
      className="mt-3 pt-3 border-t border-border"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {FIELDS.map(({ key, values, label }) => (
          <Select
            key={key}
            label={t(label)}
            className="flex-col gap-1"
            value={settings[key]}
            onChange={(value) => update(key, value as never)}
            options={[
              { value: "", label: t("any") },
              ...values.map((v) => ({ value: v, label: t(`${key}_${v}` as TranslationKey) })),
            ]}
          />
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{t("settingsHint")}</p>
    </div>
  );
}
