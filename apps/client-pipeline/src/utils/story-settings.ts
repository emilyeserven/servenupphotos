import { SECTIONS } from "#components/settings/sections";
import { useSettingsForm } from "#components/settings/use-settings-form";

// The GitHub settings for the pipeline's Storybook stories (docs/storybook.md) of the parts of a
// Settings card.

/** The GitHub section's settings. */
export const storySettingsSection =
  SECTIONS.find((section) => section.section === "github") ?? SECTIONS[0]!;

/** The GitHub card's form, with a repository and a saved token. */
export function useStorySettingsForm() {
  return useSettingsForm(storySettingsSection, {
    repo: "emilyeserven/servenupphotos",
    token: { set: true, last4: "a1b2" },
  });
}
