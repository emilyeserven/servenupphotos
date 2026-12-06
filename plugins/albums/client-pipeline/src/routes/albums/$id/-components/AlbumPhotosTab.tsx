import { useAlbumPage } from "#routes/albums/$id/-components/AlbumPage";
import {
  GroupPhotosCard,
  isReadableAlbum,
} from "@servenup/client-pipeline/src/components/group-detail/photos-card";
import { Slot } from "@servenup/client-pipeline/src/components/slot";

/** An album's Photos tab: what plugins add for the album, such as its Smart Album rules, then the photos in it. */
export function AlbumPhotosTab() {
  const { kind, group, organize } = useAlbumPage();
  return (
    <>
      {isReadableAlbum(kind, group) && <Slot id="album-page.photos" album={group} />}
      <GroupPhotosCard kind={kind} group={group} albums={organize.albums} />
    </>
  );
}
