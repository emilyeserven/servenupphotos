import { useAlbumPage } from "#routes/albums/$id/-components/AlbumPage";
import { AlbumLayoutCard } from "@servenup/client-pipeline/src/components/album-layout/album-layout-card";
import { byHand } from "@servenup/client-pipeline/src/components/group-detail/photos-card";
import { Card, CardContent } from "@servenup/client-pipeline/src/components/ui/card";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { useAlbumPickers } from "@servenup/shared/utils/album-pickers";

/** An album's Layout tab: its covers and the rows the portfolio shows it in. */
export function AlbumLayoutTab() {
  const { kind, group, organize } = useAlbumPage();
  useAlbumPickers();
  if (byHand(kind, group)) return <AlbumLayoutCard album={group} albums={organize.albums} />;
  return (
    <Card>
      <CardContent>
        <EmptyNote>
          {group.error
            ? "This album's file couldn't be read, so its layout and covers can't be changed."
            : "No layout or covers for a Smart Album: its rules decide its photos, and the portfolio shows them one after another."}
        </EmptyNote>
      </CardContent>
    </Card>
  );
}
