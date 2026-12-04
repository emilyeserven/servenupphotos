/**
 * A few photos a plugin keeps together as one marker on the map, however far in or out it's zoomed,
 * such as a Photo Set: the map never splits them apart or groups them with the photos around them.
 */
export interface MapPhotoGroup {
  id: string;
  /** What the grid its marker opens is titled, such as "Gyeongbokgung at night". */
  name: string;
  /** Its photos' IDs, in order; the first is the one on its marker. */
  photos: number[];
}

/** A group with the ID of the plugin that keeps it, which draws its marker. */
export interface KeptGroup extends MapPhotoGroup {
  plugin: string;
}

/** What the map needs of a photo to put it in a group: its ID and where it is. */
interface GroupMember {
  id: number;
  latitude: number;
  longitude: number;
  /** Whether it's placed at one of its places rather than its own GPS position. */
  approximatePosition?: boolean;
}

/** A plugin's group as the map draws it: one marker for the photos of it the filters leave. */
export interface PlacedGroup<T extends GroupMember> {
  /** The ID of the plugin that keeps it, which draws its marker. */
  plugin: string;
  id: string;
  name: string;
  /** Its photos on the map, in the group's order; the first is the one on its marker. */
  photos: T[];
  /** Where its marker goes: the middle of its photos. */
  longitude: number;
  latitude: number;
  /** Whether every photo in it is placed at one of its places, so its marker's border is softer. */
  approximate: boolean;
}

/** The groups the map draws, and the photos it draws on their own or in its clusters. */
export interface SplitPhotos<T extends GroupMember> {
  groups: PlacedGroup<T>[];
  loose: T[];
}

/** The middle of the photos, as the average of their positions. */
function middleOf(photos: GroupMember[]): { longitude: number; latitude: number } {
  const sum = (pick: (photo: GroupMember) => number) =>
    photos.reduce((total, photo) => total + pick(photo), 0) / photos.length;
  return { longitude: sum((photo) => photo.longitude), latitude: sum((photo) => photo.latitude) };
}

/**
 * Splits the photos on the map into the groups plugins keep together and the rest. A group is drawn
 * when at least two of its photos are on the map; with one left, that photo is drawn on its own
 * like any other. A photo in more than one group goes with the first.
 */
export function splitGroups<T extends GroupMember>(
  placed: T[],
  groups: KeptGroup[],
): SplitPhotos<T> {
  const byId = new Map(placed.map((photo) => [photo.id, photo]));
  const taken = new Set<number>();
  const shown: PlacedGroup<T>[] = [];
  for (const group of groups) {
    const photos = group.photos.flatMap((id) => {
      const photo = byId.get(id);
      return photo && !taken.has(id) ? [photo] : [];
    });
    if (photos.length < 2) continue;
    for (const photo of photos) taken.add(photo.id);
    const approximate = photos.every((photo) => photo.approximatePosition);
    const { plugin, id, name } = group;
    shown.push({ plugin, id, name, photos, approximate, ...middleOf(photos) });
  }
  return { groups: shown, loose: placed.filter((photo) => !taken.has(photo.id)) };
}
