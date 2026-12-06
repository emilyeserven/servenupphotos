import { useAlbumPage } from "#routes/albums/$id/-components/AlbumPage";
import { byHand } from "@servenup/client-pipeline/src/components/group-detail/photos-card";
import { Slot } from "@servenup/client-pipeline/src/components/slot";
import { Card, CardContent } from "@servenup/client-pipeline/src/components/ui/card";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { useAlbumPickers } from "@servenup/shared/utils/album-pickers";

/**
 * An album's Layout tab: its covers and the rows the portfolio shows it in, from the Album Layouts
 * plugin's slot, or a note saying why there are none.
 */
export function AlbumLayoutTab() {
  const { kind, group, organize } = useAlbumPage();
  useAlbumPickers();
  if (!byHand(kind, group)) return <LayoutNote note={noLayoutNote(group)} />;
  return (
    <Slot
      id="album-page.layout"
      album={group}
      albums={organize.albums}
      fallback={
        <LayoutNote note="Switch on the Album Layouts plugin in Settings to choose this album's covers and layout." />
      }
    />
  );
}

/** Why an album whose photos aren't chosen by hand has no layout or covers. */
function noLayoutNote(group: { error?: string }): string {
  return group.error
    ? "This album's file couldn't be read, so its layout and covers can't be changed."
    : "No layout or covers for a Smart Album: its rules decide its photos, and the portfolio shows them one after another.";
}

/** The tab's card when there's no editor to show. */
function LayoutNote({ note }: { note: string }) {
  return (
    <Card>
      <CardContent>
        <EmptyNote>{note}</EmptyNote>
      </CardContent>
    </Card>
  );
}
