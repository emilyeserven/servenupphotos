import { AppearanceEditor } from "#components/AppearanceEditor";
import { FeaturesCard } from "#components/FeaturesCard";
import { HomepageCard } from "#components/HomepageCard";
import { saveAppearanceMutation } from "#queries/appearance";
import type { Appearance } from "@servenup/appearance-shared/src/utils/appearance";
import { SaveState } from "@servenup/client-pipeline/src/components/save-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { useDelayedDraft } from "@servenup/client-pipeline/src/hooks/use-delayed-draft";

/**
 * Everything Settings → Appearance edits, one card per part, all kept in the one look file: each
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
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            How the portfolio looks to visitors: its colors in light and in dark, its font and how
            round its corners are. Start from a preset or pick your own. The pipeline keeps its own
            look.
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
