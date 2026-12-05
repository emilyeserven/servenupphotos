import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { META_FIELDS, type MetaFieldInfo, type MetaGroupFile, metaGroups } from "#queries/groups";
import { MetaGroupEditor } from "#routes/metadata-groups/-components/MetadataGroupEditor";
import { MetaMoveButtons } from "#routes/metadata-groups/-components/MetadataMoveButtons";
import { MetaUncovered } from "#routes/metadata-groups/-components/MetadataUncovered";
import {
  groupPhotoCount,
  groupTree,
  uncoveredValues,
} from "#routes/metadata-groups/-utils/meta-groups";
import {
  fieldValues,
  type MetaValueCount,
  showRange,
} from "#routes/metadata-groups/-utils/meta-values";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@servenup/client-pipeline/src/components/ui/tabs";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";
import { shownPhotos } from "@servenup/client-pipeline/src/utils/place-seeds";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { count } from "@servenup/shared/utils/words";

/** The Metadata Groups page: named groups of camera, lens, focal length and other EXIF values. */
export function MetadataGroupsPage() {
  return (
    <Page
      wide
      title="Metadata Groups"
      description="Named groups of the photos' metadata values, such as the wide-angle focal lengths, or every way EXIF spells one lens, which the portfolio's Grid filters and Numbers list. Each group is its own JSON file, combined into METADATAGROUPS.json."
    >
      <GitHubGate>{() => <MetaGroupTabs />}</GitHubGate>
    </Page>
  );
}

function MetaGroupTabs() {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the photos and metadata groups…">
      {(data) => <FieldTabs data={data} />}
    </QueryResult>
  );
}

/** One tab per metadata field, each with its groups. */
function FieldTabs({ data }: { data: CombinedData }) {
  const photos = shownPhotos(data);
  const groups = metaGroups(data);
  return (
    <Tabs defaultValue="camera">
      <TabsList className="h-auto flex-wrap">
        {META_FIELDS.map(({ field, title }) => (
          <TabsTrigger key={field} value={field}>
            {title} ({groups.filter((group) => group.field === field).length})
          </TabsTrigger>
        ))}
      </TabsList>
      {META_FIELDS.map((info) => (
        <TabsContent key={info.field} value={info.field}>
          <FieldGroups info={info} photos={photos} groups={groups} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

interface FieldGroupsProps {
  info: MetaFieldInfo;
  photos: CombinedPhoto[];
  /** Every field's groups. */
  groups: MetaGroupFile[];
}

/** One field's groups listed on the left, and the chosen one, or a new one, edited on the right. */
function FieldGroups({ info, photos, groups }: FieldGroupsProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  const own = groups.filter((group) => group.field === info.field);
  const values = fieldValues(photos, own, info.field);
  const group = own.find((g) => g.id === chosen);
  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <GroupList info={info} groups={own} values={values} chosen={group?.id} onChoose={setChosen} />
      <MetaGroupEditor
        key={group?.id ?? "new"}
        info={info}
        group={group}
        values={values}
        groups={own}
        onSaved={setChosen}
        onRemoved={() => setChosen(null)}
      />
    </div>
  );
}

interface GroupListProps {
  info: MetaFieldInfo;
  groups: MetaGroupFile[];
  values: MetaValueCount[];
  chosen?: string;
  /** Chooses a group by ID, or null for a new one. */
  onChoose: (id: string | null) => void;
}

function GroupList({ info, groups, values, chosen, onChoose }: GroupListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{info.title}</CardTitle>
        <CardDescription>
          {values.filter((v) => v.count > 0).length} {info.one} values in the photos.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {groups.length === 0 && <EmptyNote>No {info.one} groups yet.</EmptyNote>}
        {groupTree(groups).map(({ group, depth }) => (
          <GroupRow
            key={group.id}
            info={info}
            group={group}
            groups={groups}
            depth={depth}
            subgroups={groups.filter((g) => g.parent === group.id).length}
            photos={groupPhotoCount(values, groups, group)}
            uncovered={uncoveredValues(values, groups, group).length}
            chosen={group.id === chosen}
            onChoose={() => onChoose(group.id)}
          />
        ))}
        <Button variant="outline" className="mt-2 self-start" onClick={() => onChoose(null)}>
          <PlusIcon aria-hidden />
          New group
        </Button>
        <div className="mt-3 border-t pt-3">
          <MetaUncovered
            info={info}
            values={uncoveredValues(values, groups)}
            outside="any group"
            inside="a group"
          />
        </div>
      </CardContent>
    </Card>
  );
}

interface GroupRowProps {
  info: MetaFieldInfo;
  group: MetaGroupFile;
  /** The field's groups, to move the group among its siblings. */
  groups: MetaGroupFile[];
  /** How far it's nested, to indent it. */
  depth: number;
  /** How many groups are directly in it. */
  subgroups: number;
  photos: number;
  /** How many of the photos' values in it none of its subgroups has. */
  uncovered: number;
  chosen: boolean;
  onChoose: () => void;
}

/** How many values the group lists, or how many groups are in it when it lists none. */
function listed(group: MetaGroupFile, subgroups: number): string {
  const values = group.values.length;
  return values === 0 && subgroups > 0 ? count(subgroups, "group") : count(values, "value");
}

/** What the group covers: its range, such as "10–24 mm", or how many values or groups it has. */
function coverage(info: MetaFieldInfo, group: MetaGroupFile, subgroups: number): string {
  return group.range ? showRange(info.field, group.range) : listed(group, subgroups);
}

/** For a group with subgroups, how many of its values none of them has. */
function NotInSubgroups({ subgroups, uncovered }: { subgroups: number; uncovered: number }) {
  if (subgroups === 0 || uncovered === 0) return null;
  return (
    <span className="block text-amber-700 dark:text-amber-400">{uncovered} not in subgroups</span>
  );
}

function GroupRow(props: GroupRowProps) {
  const { group, groups, depth, chosen } = props;
  return (
    <div style={{ paddingLeft: `${depth * 1.25}rem` }} className="flex items-center gap-1">
      <button
        type="button"
        onClick={props.onChoose}
        aria-current={chosen}
        className={cn(
          "hover:bg-muted flex min-w-0 flex-1 items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm",
          chosen && "bg-muted font-medium",
        )}
      >
        <GroupName name={group.name} nested={depth > 0} />
        <span className="text-muted-foreground shrink-0 text-right text-xs">
          {coverage(props.info, group, props.subgroups)}, {count(props.photos, "photo")}
          <NotInSubgroups subgroups={props.subgroups} uncovered={props.uncovered} />
        </span>
      </button>
      <MetaMoveButtons group={group} groups={groups} />
    </div>
  );
}

function GroupName({ name, nested }: { name: string; nested: boolean }) {
  return (
    <span className="min-w-0 truncate">
      {nested && (
        <span className="text-muted-foreground" aria-hidden>
          ↳{" "}
        </span>
      )}
      {name}
    </span>
  );
}
