// Sample answers for the Photo Sets plugin's routes (plugins/photo-sets/be-pipeline/sets_routes.go).
import { added, entryFixtures } from "./shared.mjs";

/** The sample answers for the Photo Sets routes, keyed "METHOD /api/path": saving and removing a set. */
export function photoSetsFixtures() {
  return entryFixtures("photo-sets", "sample-set", added.photosets[0].data, (body) => ({
    ...body,
    id: "sample-set",
  }));
}
