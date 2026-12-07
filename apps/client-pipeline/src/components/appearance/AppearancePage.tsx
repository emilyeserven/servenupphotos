import { AppearanceEditor } from "#components/appearance/AppearanceEditor";
import { FeaturesCard } from "#components/appearance/FeaturesCard";
import { HomepageCard } from "#components/appearance/HomepageCard";
import { SaveState } from "#components/save-state";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { useDelayedDraft } from "#hooks/use-delayed-draft";
import { saveAppearanceMutation } from "#queries/appearance";
import type { Appearance } from "@servenup/shared/utils/appearance";

/**
 * Everything the Portfolio Appearance page edits, one card per part, all kept in the one look file: each
 * change shows at once and is saved as a change waiting for Commit shortly after. saved is the
 * look the next Commit has.
 */
export function AppearancePage({ saved }: { saved: Appearance }) {
  const { value: look, update, error, saving } = useDelayedDraft(saved, saveAppearanceMutation);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <SaveState saving={saving} error={error} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Look</CardTitle>
          <CardDescription>
            The portfolio's colors in light and in dark, its fonts and how round its corners are.
            Start from a preset or pick your own.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AppearanceEditor look={look} onChange={update} />
        </CardContent>
      </Card>
      <HomepageCard look={look} onChange={update} />
      <FeaturesCard
        mainViews={look.mainViews}
        onChange={(mainViews) => update({ ...look, mainViews })}
      />
    </div>
  );
}
