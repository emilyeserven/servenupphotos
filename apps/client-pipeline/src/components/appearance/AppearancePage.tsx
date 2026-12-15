import { useState } from "react";
import { FeaturesPreview } from "#components/appearance/FeaturesPreview";
import { FeaturesSettings } from "#components/appearance/FeaturesSettings";
import { HomepagePreview } from "#components/appearance/HomepagePreview";
import { HomepageSettings } from "#components/appearance/HomepageSettings";
import { LookPreviews, LookSettings } from "#components/appearance/LookSettings";
import { SectionSwitcher } from "#components/appearance/SectionSwitcher";
import { SaveState } from "#components/save-state";
import { Card, CardContent } from "#components/ui/card";
import { useDelayedDraft } from "#hooks/use-delayed-draft";
import { saveAppearanceMutation } from "#queries/appearance";
import type { Appearance } from "@servenup/shared/utils/appearance";

/** The sections of Portfolio Appearance, by ID, with the title and description each shows. */
const SECTIONS = {
  look: {
    title: "Look",
    description:
      "The portfolio's colors in light and in dark, its fonts and how round its corners are. Start from a preset or pick your own.",
  },
  homepage: {
    title: "Homepage",
    description:
      "The site's name, and how the portfolio's homepage is laid out over its photos. The name also shows in the link back to the homepage on every page.",
  },
  features: {
    title: "Features",
    description:
      "Main features are the big tiles in the portfolio's site menu and on its homepage, in this order. Secondary features are the small links under them. A feature shows on the portfolio only once it has something to show.",
  },
} as const;

/** One of SECTIONS' IDs. */
type SectionId = keyof typeof SECTIONS;

/** The sections as the choices of the switcher, in order. */
const SECTION_OPTIONS = (Object.keys(SECTIONS) as SectionId[]).map((value) => ({
  value,
  label: SECTIONS[value].title,
}));

interface SectionProps {
  section: SectionId;
  look: Appearance;
  /** Called with the whole look when one of its parts changes. */
  onChange: (look: Appearance) => void;
}

/** The settings of the section that's open. */
function SectionSettings({ section, look, onChange }: SectionProps) {
  if (section === "look") return <LookSettings look={look} onChange={onChange} />;
  if (section === "homepage") return <HomepageSettings look={look} onChange={onChange} />;
  return (
    <FeaturesSettings
      mainViews={look.mainViews}
      onChange={(mainViews) => onChange({ ...look, mainViews })}
    />
  );
}

/** The preview of the section that's open, drawn from the look as it's being edited. */
function SectionPreview({ section, look }: Omit<SectionProps, "onChange">) {
  if (section === "look") return <LookPreviews look={look} />;
  if (section === "homepage") return <HomepagePreview look={look} />;
  return <FeaturesPreview mainViews={look.mainViews} />;
}

/**
 * Everything the Portfolio Appearance page edits, all kept in the one look file. A third of the
 * page is the dropdown that switches between its sections (Look, Homepage and Features), showing
 * the open section's title, with its description and settings; the other two thirds are that section's preview. Each change
 * shows at once and is saved as a change waiting for Commit shortly after. saved is the look the
 * next Commit has.
 */
export function AppearancePage({ saved }: { saved: Appearance }) {
  const { value: look, update, error, saving } = useDelayedDraft(saved, saveAppearanceMutation);
  const [section, setSection] = useState<SectionId>("look");
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <SaveState saving={saving} error={error} />
      </div>
      <Card>
        <CardContent className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-col gap-2">
              <SectionSwitcher options={SECTION_OPTIONS} value={section} onChange={setSection} />
              <p className="text-muted-foreground text-sm">{SECTIONS[section].description}</p>
            </div>
            <SectionSettings section={section} look={look} onChange={update} />
          </div>
          <div className="min-w-0 lg:sticky lg:top-4 lg:col-span-2">
            <SectionPreview section={section} look={look} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
