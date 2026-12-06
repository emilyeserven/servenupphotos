import { useMutation } from "@tanstack/react-query";
import { PencilIcon, SparklesIcon, Undo2Icon } from "lucide-react";
import { useMemo, useState } from "react";
import { DateRules } from "#components/DateRules";
import { RuleList } from "#components/RuleList";
import { type RuleParams, useRuleParams } from "#hooks/use-rule-params";
import { setSmartRulesMutation, smartAlbumFor } from "#queries/smart-albums";
import { entriesMatching, labelsOf, type RulePhotos, rulePhotos } from "#utils/rule-photos";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { GridFilterBar } from "@servenup/client-pipeline/src/components/gallery/grid-filters";
import { PhotoTile } from "@servenup/client-pipeline/src/components/group-photo-grid";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { SavedInApp } from "@servenup/client-pipeline/src/components/waiting-for-commit";
import type { Group } from "@servenup/client-pipeline/src/queries/organize";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { type CombinedPhoto, currentLists } from "@servenup/client-pipeline/src/utils/group-photos";
import type { TimelineLabel } from "@servenup/shared/utils/timeline-labels";
import { count } from "@servenup/shared/utils/words";
import { type SmartRules } from "@servenup/smart-albums-shared/src/utils/smart-album-files";
import { ruleCount } from "@servenup/smart-albums-shared/src/utils/smart-albums";

/** How many of the matching photos the editor shows. */
const PREVIEW_PHOTOS = 12;

/**
 * Makes the album a Smart Album, whose photos are the ones its rules match rather than ones chosen
 * by hand, or edits or drops its rules. The rules are the portfolio Grid's filters plus a timeline
 * label and the first and last days, and they're worked out again whenever the photos change.
 */
export function SmartAlbumCard({ album }: { album: Group }) {
  const [editing, setEditing] = useState(false);
  const saved = useSavedRules(album.id);
  const rules = useRuleParams();
  const save = useRulesSave(() => {
    rules.clear();
    setEditing(false);
  });
  const edit = () => {
    save.reset();
    rules.start(saved);
    setEditing(true);
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SparklesIcon className="size-4" aria-hidden />
          Smart Album
        </CardTitle>
        <CardDescription>
          A Smart Album's photos are every photo its rules match, using the portfolio Grid's
          filters, so new photos join it on their own. It has only those: no photos added by hand,
          and no custom covers or layout.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        {editing ? (
          <RuleEditor
            album={album}
            rules={rules}
            save={save}
            onCancel={() => {
              rules.clear();
              setEditing(false);
            }}
          />
        ) : (
          <SavedRules album={album} saved={saved} save={save} onEdit={edit} />
        )}
        <RulesOutcome save={save} />
      </CardContent>
    </Card>
  );
}

/** The album's saved rules, as the next Commit will have them; undefined for an album of chosen photos. */
function useSavedRules(id: string): SmartRules | undefined {
  const { data } = useCombinedData();
  const rules = smartAlbumFor(data, id)?.rules;
  return ruleCount(rules) > 0 ? rules : undefined;
}

/** Saves or removes the album's rules, then calls onSaved. */
function useRulesSave(onSaved: () => void) {
  return useMutation({ ...setSmartRulesMutation, onSuccess: onSaved });
}

type RulesSave = ReturnType<typeof useRulesSave>;

/** The album's saved rules and the buttons to edit or drop them, or to give it some. */
function SavedRules({
  album,
  saved,
  save,
  onEdit,
}: {
  album: Group;
  saved: SmartRules | undefined;
  save: RulesSave;
  onEdit: () => void;
}) {
  const labels = useCombinedLabels();
  if (!saved) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p>This album's photos are chosen by hand.</p>
        <Button variant="outline" onClick={onEdit}>
          <SparklesIcon />
          Pick its photos with rules
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-3">
      <RuleList rules={saved} labels={labels} />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={onEdit}>
          <PencilIcon />
          Edit rules
        </Button>
        <Button
          variant="outline"
          disabled={save.isPending}
          onClick={() => save.mutate({ id: album.id, rules: null })}
        >
          {save.isPending ? <Spinner /> : <Undo2Icon />}
          Stop using rules
        </Button>
      </div>
    </div>
  );
}

/** The Trips in the combined lists, with the changes waiting for Commit; none until read. */
function useCombinedLabels(): TimelineLabel[] {
  const { data } = useCombinedData();
  return data ? labelsOf(currentLists(data)) : [];
}

interface RuleEditorProps {
  album: Group;
  rules: RuleParams;
  save: RulesSave;
  onCancel: () => void;
}

/** The rules being edited, the photos they match, and the buttons to save them or cancel. */
function RuleEditor(props: RuleEditorProps) {
  const combined = useCombinedData();
  const tried = useMemo(() => rulePhotos(combined.data), [combined.data]);
  return (
    <QueryResult
      query={{ isPending: combined.isPending, error: combined.error, data: tried }}
      pendingLabel="Reading ALLPHOTOS.json…"
    >
      {(found) => <RuleFields tried={found} {...props} />}
    </QueryResult>
  );
}

/** The rule fields and match preview once the photos are read. */
function RuleFields({
  album,
  rules,
  save,
  onCancel,
  tried,
}: RuleEditorProps & { tried: RulePhotos }) {
  const rulesSet = ruleCount(rules.draft);
  return (
    <>
      <DateRules rules={rules} labels={tried.labels} />
      <GridFilterBar photos={tried.photos} />
      <MatchPreview tried={tried} rules={rules.draft} ruleTotal={rulesSet} />
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={rulesSet === 0 || save.isPending}
          onClick={() => save.mutate({ id: album.id, rules: rules.draft })}
        >
          {save.isPending && <Spinner />}
          Save rules
        </Button>
        <Button variant="outline" disabled={save.isPending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </>
  );
}

/** How many photos the rules match, and the first of them; a prompt while no rule is set. */
function MatchPreview({
  tried,
  rules,
  ruleTotal,
}: {
  tried: RulePhotos;
  rules: SmartRules;
  ruleTotal: number;
}) {
  if (ruleTotal === 0) {
    return (
      <p className="text-muted-foreground">
        Set a Trip, a day or one of the filters to pick the album's photos.
      </p>
    );
  }
  const matching = entriesMatching(tried, rules);
  return (
    <div className="flex flex-col gap-3">
      <p className="font-medium">
        {count(ruleTotal, "rule")} {ruleTotal === 1 ? "matches" : "match"}{" "}
        {count(matching.length, "photo")}
        {matching.length > PREVIEW_PHOTOS && `, the first ${PREVIEW_PHOTOS} shown`}.
      </p>
      <PreviewTiles photos={matching.slice(0, PREVIEW_PHOTOS)} />
    </div>
  );
}

function PreviewTiles({ photos }: { photos: CombinedPhoto[] }) {
  if (photos.length === 0) return null;
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))]">
      {photos.map((photo, i) => (
        <li key={`${String(photo.file)}-${i}`}>
          <PhotoTile photo={photo} />
        </li>
      ))}
    </ul>
  );
}

/** What saving did, or why it failed. */
function RulesOutcome({ save }: { save: RulesSave }) {
  if (save.isError) return <ErrorNote error={save.error} />;
  if (!save.data?.changed) return null;
  return <SavedInApp what="the rules" />;
}
