import { useLightroomAlbumsStore } from "#stores/lightroom-albums";
import type { LightroomAlbum, LightroomItem, LightroomStage } from "#utils/lightroom-albums";

// A sample Lightroom album tree for the Lightroom Albums plugin's Storybook stories
// (docs/storybook.md), put in the plugin's store (kept in this browser) before each story.

/** An album in the sample tree, at a stage, with how many photos it has now and had at first. */
function album(
  folder: string,
  name: string,
  stage: LightroomStage | null,
  photoCount: number,
  originalCount = photoCount,
): LightroomAlbum {
  return {
    kind: "album",
    name,
    path: `${folder}/${name}`,
    photoCount,
    originalCount,
    smart: false,
    offline: stage === "Cull Round 1",
    stage,
    notes: stage === "Editing" ? "Warm the evening ones." : "",
  };
}

/** Two folders of trips, their albums at different stages. */
const ITEMS: LightroomItem[] = [
  {
    kind: "folder",
    name: "Japan 2024",
    path: "Japan 2024",
    collapsed: false,
    children: [
      album("Japan 2024", "Kyoto", "Editing", 212, 640),
      album("Japan 2024", "Osaka", "Cull Round 2", 388, 702),
      album("Japan 2024", "Nara", "Done", 64, 190),
    ],
  },
  {
    kind: "folder",
    name: "Korea 2025",
    path: "Korea 2025",
    collapsed: false,
    children: [
      album("Korea 2025", "Seoul", "Cull Round 1", 1204),
      album("Korea 2025", "Busan", "Cropping", 156, 410),
      album("Korea 2025", "Jeju", null, 530),
    ],
  },
];

/** The first album of the sample tree, Kyoto, being edited. */
export const storyLightroomAlbum = (ITEMS[0] as { children: LightroomAlbum[] }).children[0]!;

/** Every album of the sample tree. */
export const storyLightroomAlbums = ITEMS.flatMap((item) =>
  item.kind === "folder" ? (item.children as LightroomAlbum[]) : [item],
);

/** Puts the sample tree in the store, every folder open, shown as a tree. */
export function seedLightroomAlbums() {
  useLightroomAlbumsStore.setState({
    file: { source: "lightroom-classic", updatedAt: "2026-12-04T18:30:00Z", items: ITEMS },
    closedFolders: [],
    view: "tree",
  });
}

/** Empties the store, as before the first import. */
export function clearLightroomAlbums() {
  useLightroomAlbumsStore.setState({ file: null });
}
