import { useNavigate, useSearch } from "@tanstack/react-router";
import { photoSetFiles } from "#queries/photo-sets";
import { SetChooser } from "#routes/photo-sets/-components/SetChooser";
import { SetEditor } from "#routes/photo-sets/-components/SetEditor";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { DecidedPhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import type { PhotoSet } from "@servenup/photo-sets-shared/src/utils/photo-sets";

/**
 * The Photo Sets page, under Organize: photos the portfolio's map always keeps together as one
 * marker, made and edited one set at a time.
 */
export function PhotoSetsPage() {
  return (
    <Page
      wide
      title="Photo Sets"
      description="Photos the portfolio's map always shows as one marker, a photo with another stacked behind it, however far in or out it's zoomed; clicking it opens the set's photos. A photo can be in one set. Each set is one JSON file, combined into PHOTOSETS.json."
    >
      <GitHubGate>
        {() => <DecidedPhotoFiles>{(photos) => <Sets photos={photos} />}</DecidedPhotoFiles>}
      </GitHubGate>
    </Page>
  );
}

/** The set chosen in the address (`?set=`), or else the first one. */
function useChosenSet(sets: PhotoSet[]) {
  const search = useSearch({ strict: false }) as { set?: string };
  const navigate = useNavigate();
  const chosen = sets.find((set) => set.id === search.set) ?? sets[0];
  const choose = (id: string | undefined) =>
    void navigate({
      to: ".",
      search: (prev: Record<string, unknown>) => ({ ...prev, set: id }),
      resetScroll: false,
    });
  return { chosen, choose };
}

function Sets({ photos }: { photos: SocialPhoto[] }) {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the Photo Sets…">
      {(data) => <SetsFound sets={photoSetFiles(data)} photos={photos} />}
    </QueryResult>
  );
}

/** The sets to choose from, and the chosen one's editor. */
function SetsFound({ sets, photos }: { sets: PhotoSet[]; photos: SocialPhoto[] }) {
  const { chosen, choose } = useChosenSet(sets);
  return (
    <div className="flex flex-col gap-4">
      <SetChooser
        key={sets.length === 0 ? "none" : "some"}
        sets={sets}
        chosen={chosen}
        onChoose={choose}
      />
      {chosen && <SetEditor key={chosen.id} saved={chosen} sets={sets} photos={photos} />}
    </div>
  );
}
