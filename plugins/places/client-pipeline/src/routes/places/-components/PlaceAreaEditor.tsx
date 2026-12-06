import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { AreaSearch } from "@servenup/client-pipeline/src/components/area-search";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import type { Area } from "@servenup/client-pipeline/src/queries/areas";
import {
  deletePlaceAreaMutation,
  type PlaceArea,
  placeAreaQuery,
  savePlaceAreaMutation,
} from "@servenup/client-pipeline/src/queries/place-areas";

/** How many points an outline has. */
function pointCount(area: PlaceArea): number {
  return area.shape.flat(2).length;
}

/**
 * A place's area, such as a park's outline, which the portfolio's map shades while a visitor points
 * at the place in its Places menu, and after picking it: found on OpenStreetMap by name or Wikidata
 * ID, saved as a change waiting for Commit, or removed.
 */
export function PlaceAreaEditor({ id, name }: { id: string; name: string }) {
  const queryClient = useQueryClient();
  const area = useQuery(placeAreaQuery(id));
  const refresh = { onSuccess: () => queryClient.invalidateQueries(placeAreaQuery(id)) };
  const save = useMutation(savePlaceAreaMutation);
  const remove = useMutation(deletePlaceAreaMutation);
  const pick = ({ osm, shape }: Area) => save.mutate({ id, area: { osm, shape } }, refresh);
  return (
    <section className="flex flex-col gap-2 border-t pt-4" aria-labelledby="place-area-title">
      <SectionTitle id="place-area-title">Area on the map</SectionTitle>
      <p className="text-muted-foreground text-xs">
        The outline the portfolio's map shades while a visitor points at this place in its Places
        menu, and after picking it. Saved next to the place as its own file, so PLACES.json stays
        small.
      </p>
      <AreaStatus
        area={area.data}
        busy={remove.isPending}
        onRemove={() => remove.mutate(id, refresh)}
      />
      <AreaSearch initial={name} onPick={pick} />
      <ErrorNote error={save.error ?? remove.error} className="text-xs" />
    </section>
  );
}

interface AreaStatusProps {
  area: PlaceArea | null | undefined;
  busy: boolean;
  onRemove: () => void;
}

/** Whether the place has an area, how detailed it is, and removing it. */
function AreaStatus({ area, busy, onRemove }: AreaStatusProps) {
  if (!area) return <p className="text-sm">No area yet.</p>;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span>
        An outline of {pointCount(area)} points{area.osm && ` from OpenStreetMap ${area.osm}`}.
      </span>
      <Button variant="ghost" size="sm" disabled={busy} onClick={onRemove}>
        <Trash2 aria-hidden />
        Remove
      </Button>
    </div>
  );
}
