import { useState } from "react";
import { gearFiles, type GearRow, gearRows } from "#queries/gear";
import { GearCropCard } from "#routes/gear-photos/-components/GearCropCard";
import { GearEditor } from "#routes/gear-photos/-components/GearEditor";
import { GearList } from "#routes/gear-photos/-components/GearList";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { shownPhotos } from "@servenup/client-pipeline/src/utils/place-seeds";
import type { GearKind } from "@servenup/gear-photos-shared/src/utils/gear-files";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/** The Gear Pictures page: a picture and a few words for each camera and lens. */
export function GearPicturesPage() {
  return (
    <Page
      wide
      title="Gear Pictures"
      description="A picture and a few words for each camera and lens, shown in the portfolio's Gear & settings filter in place of its drawing of that kind of camera or lens. Pictures go to R2 as uploaded as soon as they're chosen, and the portfolio shows only each one's sized version, all exactly 267 × 200, lined up with the others in the sizing card under them; each camera's or lens's file is one JSON file, combined into GEARPHOTOS.json."
    >
      <GitHubGate>{() => <Gear />}</GitHubGate>
    </Page>
  );
}

function Gear() {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the photos and gear pictures…">
      {(data) => <GearChooser data={data} />}
    </QueryResult>
  );
}

/** The chosen camera or lens: its kind and name. */
interface Chosen {
  kind: GearKind;
  name: string;
}

/** The cameras and lenses listed on the left, and the chosen one's picture edited on the right. */
function GearChooser({ data }: { data: CombinedData }) {
  const [kind, setKind] = useState<GearKind>("camera");
  const [chosen, setChosen] = useState<Chosen | undefined>();
  const rows = gearRows(shownPhotos(data), gearFiles(data), kind);
  const row = chosenRow(rows, chosen) ?? rows[0];
  const files = gearFiles(data);
  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <GearList
          kind={kind}
          onKind={setKind}
          rows={rows}
          chosen={row?.name}
          onChoose={(name) => setChosen({ kind, name })}
        />
        <ChosenGear row={row} />
      </div>
      <GearCropCard kind={kind} files={files.filter((file) => file.kind === kind)} />
    </div>
  );
}

/** The chosen camera's or lens's row, when it's among the rows. */
function chosenRow(rows: GearRow[], chosen?: Chosen): GearRow | undefined {
  return rows.find((row) => row.kind === chosen?.kind && row.name === chosen.name);
}

/** The editor for the chosen camera or lens, keyed by it so each starts from its saved file. */
function ChosenGear({ row }: { row?: GearRow }) {
  if (!row) return <EmptyNote>No photo names one yet.</EmptyNote>;
  return <GearEditor key={`${row.kind}\u0000${row.name}\u0000${row.file?.id ?? ""}`} row={row} />;
}
