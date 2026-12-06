import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { LensEditor } from "#routes/lenses/-components/LensEditor";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { type CustomLens, customLenses } from "@servenup/client-pipeline/src/queries/lenses";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { chosenLens } from "@servenup/client-pipeline/src/utils/custom-lens";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";
import { shownPhotos } from "@servenup/client-pipeline/src/utils/place-seeds";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/**
 * The Custom Lenses page: lenses the EXIF doesn't name well, such as manual ones, to pick on the
 * Photo page, listed on the left and the chosen one, or a new one, edited on the right. Custom
 * Lenses in the sidebar's Configuration section opens it.
 */
export function CustomLensesPage() {
  return (
    <Page
      wide
      title="Custom Lenses"
      description="Lenses the EXIF doesn't name well, such as manual lenses adapted to the camera. Pick one on the Photo page and the photo gets its name as its lens, and its focal length and aperture. Each is one JSON file, combined into LENSES.json."
    >
      <GitHubGate>{() => <CustomLenses />}</GitHubGate>
    </Page>
  );
}

function CustomLenses() {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the photos and custom lenses…">
      {(data) => <LensChooser data={data} />}
    </QueryResult>
  );
}

/** The chosen lens's ID, or "" for a new one. */
const NEW_LENS = "";

/** The lenses listed on the left, and the chosen one, or a new one, edited on the right. */
function LensChooser({ data }: { data: CombinedData }) {
  const lenses = customLenses(data);
  const [chosen, setChosen] = useState<string>(() => lenses[0]?.id ?? NEW_LENS);
  const lens = lenses.find((l) => l.id === chosen);
  const photos = shownPhotos(data);
  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <LensList lenses={lenses} photos={photos} chosen={lens?.id} onChoose={setChosen} />
      <LensEditor
        key={lens?.id ?? NEW_LENS}
        lens={lens}
        photos={photos.filter((p) => lens !== undefined && chosenLens(p) === lens.id).length}
        onSaved={setChosen}
      />
    </div>
  );
}

interface LensListProps {
  lenses: CustomLens[];
  photos: CombinedPhoto[];
  chosen?: string;
  onChoose: (id: string) => void;
}

function LensList({ lenses, photos, chosen, onChoose }: LensListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Custom lenses</CardTitle>
        <CardDescription>With how many photos have each.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {lenses.length === 0 && <EmptyNote>No custom lenses yet.</EmptyNote>}
        {lenses.map((lens) => (
          <button
            key={lens.id}
            type="button"
            onClick={() => onChoose(lens.id)}
            aria-current={lens.id === chosen}
            className={cn(
              "hover:bg-muted flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm",
              lens.id === chosen && "bg-muted font-medium",
            )}
          >
            <span className="min-w-0 truncate">{lens.name}</span>
            <span className="text-muted-foreground shrink-0 text-xs">
              {photos.filter((p) => chosenLens(p) === lens.id).length}
            </span>
          </button>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-2 self-start"
          disabled={chosen === undefined}
          onClick={() => onChoose(NEW_LENS)}
        >
          <PlusIcon aria-hidden />
          New lens
        </Button>
      </CardContent>
    </Card>
  );
}
