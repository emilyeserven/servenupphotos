import { createFileRoute } from "@tanstack/react-router";
import { MonitorIcon, MoonIcon, Settings, SunIcon } from "lucide-react";
import { useState } from "react";
import { SettingChoices, type SettingOption } from "#components/setting-choices";
import { SettingsSection } from "#components/settings-section";
import { SiteHomeLink } from "#components/site-home-link";
import { Slot } from "#components/slot";
import { type Theme, useTheme } from "#components/theme-provider";
import { OptionCheckbox } from "#components/view-options-button";
import { readShowLowerTier, saveShowLowerTier } from "@servenup/shared/utils/lower-tier";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

const themeOptions: SettingOption<Theme>[] = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "system", label: "System", Icon: MonitorIcon },
];

/**
 * The portfolio's Settings page, linked from the bottom of the site menu: how place names are
 * written (the Localizations plugin's, in the `settings.script-display` slot), the color theme, and whether Lower Tier photos show. Each is remembered in this browser.
 */
function SettingsPage() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-16 sm:px-6">
      <header>
        <SiteHomeLink className="mb-1" />
        <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight">
          <Settings className="size-8 text-muted-foreground" aria-hidden />
          Settings
        </h1>
        <p className="mt-2 text-muted-foreground">
          How the portfolio looks for you. Each choice is remembered in this browser only.
        </p>
      </header>
      <Slot id="settings.script-display" />
      <SettingsSection
        id="color-theme"
        title="Color theme"
        description="Light or dark colors, or System to follow your device's setting and change with it."
      >
        <SettingChoices
          labelledBy="color-theme"
          options={themeOptions}
          value={theme}
          onChange={setTheme}
        />
      </SettingsSection>
      <LowerTierSection />
    </div>
  );
}

/** Saves the Show Lower Tier photos choice and reloads the page so every view reads it. */
function change(next: boolean) {
  saveShowLowerTier(next);
  window.location.reload();
}

/**
 * The **Show Lower Tier photos** checkbox. Every view reads the photos once as the page loads, so
 * changing it reloads the page.
 */
function LowerTierSection() {
  const [show] = useState(readShowLowerTier);
  return (
    <SettingsSection
      id="lower-tier"
      title="Lower Tier photos"
      description="Lower Tier photos are ones worth keeping that aren't among the best. They're left out of every view unless this is on. Changing it reloads the page."
    >
      <OptionCheckbox label="Show Lower Tier photos" checked={show} onChange={change} />
    </SettingsSection>
  );
}
