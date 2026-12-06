import {
  SettingChoices,
  type SettingOption,
} from "@servenup/portfolio/src/components/setting-choices";
import { SettingsSection } from "@servenup/portfolio/src/components/settings-section";
import { useScriptDisplay } from "@servenup/shared/components/script-display-provider";
import type { ScriptDisplay } from "@servenup/shared/utils/localize";

// Least to most native. A name without the chosen way saved shows the most native way it has
// short of it, down to English.
const scriptOptions: SettingOption<ScriptDisplay>[] = [
  { value: "english", label: "English" },
  { value: "romanized", label: "Romanized" },
  { value: "phonetic", label: "Phonetic" },
  { value: "native", label: "Native" },
];

/** The Settings page's Script display: how place, city and country names are written across the portfolio. */
export function ScriptDisplaySetting() {
  const { script, setScript } = useScriptDisplay();
  return (
    <SettingsSection
      id="script-display"
      title="Script display"
      description="How the names of places, cities and countries are written across the portfolio: in English, romanized, as they're said locally, or in their own script, such as Tokyo, Tōkyō, とうきょう or 東京. A name without the chosen way shows the closest one it has."
    >
      <SettingChoices
        labelledBy="script-display"
        options={scriptOptions}
        value={script}
        onChange={setScript}
      />
    </SettingsSection>
  );
}
