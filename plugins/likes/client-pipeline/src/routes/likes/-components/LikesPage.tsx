import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { MostLiked, photoTitles } from "#components/MostLiked";
import { type ViewerLikes, viewerLikes, importedText } from "#queries/likes";
import { ViewerImporter } from "#routes/likes/-components/Importer";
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
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/** The User Likes page: the lists of liked photos people sent from the portfolio's My Likes page. */
export function ViewerLikesPage() {
  return (
    <Page
      wide
      title="User Likes"
      description="The photos people liked on the portfolio, from the list My Likes' “Send to photographer” makes. Each person is one JSON file, combined into LIKES.json, and importing a person's list again replaces their old one, so nobody's likes count twice."
    >
      <GitHubGate>{() => <Likes />}</GitHubGate>
    </Page>
  );
}

function Likes() {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the photos and user likes…">
      {(data) => <ViewerChooser data={data} />}
    </QueryResult>
  );
}

/** The chosen person's ID, or "" for a new one. */
const NEW_VIEWER = "";

/** The people listed on the left and the chosen one, or a new one, imported on the right, with the totals under them. */
function ViewerChooser({ data }: { data: CombinedData }) {
  const viewers = viewerLikes(data);
  const [chosen, setChosen] = useState<string>(() => viewers[0]?.id ?? NEW_VIEWER);
  const viewer = viewers.find((f) => f.id === chosen);
  const titles = photoTitles(data);
  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ViewerList viewers={viewers} chosen={viewer?.id} onChoose={setChosen} />
        <ViewerImporter
          key={viewer?.id ?? NEW_VIEWER}
          viewer={viewer}
          viewers={viewers}
          titles={titles}
          onSaved={setChosen}
        />
      </div>
      <MostLiked viewers={viewers} titles={titles} />
    </div>
  );
}

interface ViewerListProps {
  viewers: ViewerLikes[];
  chosen?: string;
  onChoose: (id: string) => void;
}

function ViewerList({ viewers, chosen, onChoose }: ViewerListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>People</CardTitle>
        <CardDescription>
          Everyone who sent their likes, with how many photos they liked.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {viewers.length === 0 && <EmptyNote>No viewers have sent their likes yet.</EmptyNote>}
        {viewers.map((viewer) => (
          <button
            key={viewer.id}
            type="button"
            onClick={() => onChoose(viewer.id)}
            aria-current={viewer.id === chosen}
            className={cn(
              "hover:bg-muted flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm",
              viewer.id === chosen && "bg-muted font-medium",
            )}
          >
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{viewer.name}</span>
              <span className="text-muted-foreground text-xs font-normal">
                {importedText(viewer.importedAt)}
              </span>
            </span>
            <span className="text-muted-foreground shrink-0 text-xs">{viewer.photos.length}</span>
          </button>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-2 self-start"
          disabled={chosen === undefined}
          onClick={() => onChoose(NEW_VIEWER)}
        >
          <PlusIcon aria-hidden />
          New person
        </Button>
      </CardContent>
    </Card>
  );
}
