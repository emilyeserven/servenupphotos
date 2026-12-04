import type { Group } from "#queries/organize";
import { groupId } from "@servenup/shared/utils/entry-ids";

/** The album a suggested name is: an existing one with that ID or name (ignoring case), or a new one. */
export function albumFor(
  name: string,
  albums: Pick<Group, "id" | "name">[],
): { id: string; existing: boolean } {
  const id = groupId(name);
  const lower = name.trim().toLowerCase();
  const found = albums.find((a) => a.id === id || a.name.trim().toLowerCase() === lower);
  return found ? { id: found.id, existing: true } : { id, existing: false };
}
