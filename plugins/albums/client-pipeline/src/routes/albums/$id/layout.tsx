import { createFileRoute } from "@tanstack/react-router";
import { AlbumLayoutTab } from "#routes/albums/$id/-components/AlbumLayoutTab";
import { AlbumCrumbs } from "#utils/album-crumbs";

/** An album page's Layout tab: its layout and covers. */
export const Route = createFileRoute("/albums/$id/layout")({
  component: AlbumLayoutTab,
  staticData: { wide: true, crumbs: AlbumCrumbs },
});
