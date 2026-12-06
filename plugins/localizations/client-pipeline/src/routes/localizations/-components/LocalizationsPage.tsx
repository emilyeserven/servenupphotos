import { useIsMutating } from "@tanstack/react-query";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { FloatingAction } from "@servenup/client-pipeline/src/components/floating-actions";
import {
  type LocalizationDrafts as Drafts,
  useLocalizationDrafts,
  useLocalizationRows,
} from "@servenup/client-pipeline/src/components/localization-drafts";
import { LocalizationRowForms } from "@servenup/client-pipeline/src/components/localization-row";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { PluginLink } from "@servenup/client-pipeline/src/components/plugin-link";
import { ReadingNote } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@servenup/client-pipeline/src/components/ui/tabs";
import type { LocalizationRow } from "@servenup/client-pipeline/src/utils/place-seeds";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import type { LocalizationType } from "@servenup/shared/utils/place-entries";

/**
 * The Localizations page: how each country, state, city and place is written and said where it is,
 * and each relation word, such as "near", in each country.
 */
export function LocalizationsPage() {
  return (
    <Page
      wide
      title="Localizations"
      description="How each country, state, city and place is written and said where it is: its romanization, its local pronunciation (such as furigana) and its local script (such as hangeul or kanji). Countries, states and cities come from ALLPHOTOS.json, places from the Places page, and relation words from the photos' places. Each one is its own JSON file, combined into LOCALIZATIONS.json."
    >
      <GitHubGate>{() => <LocalizationTabs />}</GitHubGate>
    </Page>
  );
}

const TABS: { type: LocalizationType; title: string }[] = [
  { type: "country", title: "Countries" },
  { type: "state", title: "States" },
  { type: "city", title: "Cities" },
  { type: "place", title: "Places" },
  { type: "relation", title: "Relations" },
];

function LocalizationTabs() {
  const { rows, pending, error } = useLocalizationRows();
  const drafts = useLocalizationDrafts(rows);
  if (pending) return <ReadingNote label="Reading photos, places and localizations…" />;
  return (
    <>
      <ErrorNote error={error} />
      <SaveAllButton drafts={drafts} />
      <Tabs defaultValue="country">
        <TabsList>
          {TABS.map(({ type, title }) => (
            <TabsTrigger key={type} value={type}>
              {title} ({rows.filter((row) => row.type === type).length})
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map(({ type, title }) => (
          <TabsContent key={type} value={type}>
            <LocalizationCard
              type={type}
              title={title}
              rows={rows.filter((r) => r.type === type)}
              drafts={drafts}
            />
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}

/**
 * Queues a save of every changed row, on every tab, at the top right next to the sync button.
 * The saves run one at a time, each its own commit.
 */
function SaveAllButton({ drafts }: { drafts: Drafts }) {
  const count = drafts.changed.length;
  const busy = useIsMutating({ mutationKey: ["localizations", "save"] });
  return (
    <FloatingAction>
      <Button
        className="h-9 rounded-full shadow-md"
        disabled={count === 0}
        onClick={drafts.saveAll}
      >
        {busy > 0 && <Spinner />}
        Save all{count > 0 && ` (${count})`}
      </Button>
    </FloatingAction>
  );
}

const DESCRIPTIONS: Record<LocalizationType, string> = {
  country:
    "Every country the photos show: the custom one written on the Photo page, or else the one from the EXIF.",
  state:
    "Every state, province or prefecture the photos show: the custom one written on the Photo page, or else the one from the EXIF.",
  city: "Every city the photos show: the custom one written on the Photo page, or else the one from the EXIF.",
  place: "Every place on the Places page.",
  relation:
    "Every relation word the photos use with their places, such as near, once for each country the photos are in, since a word is written one way in Japan and another in South Korea. Write {place} where the place goes when the word comes after it, such as {place}の近く or {place} 근처; without it, the word goes before the place, as in English.",
};

interface LocalizationCardProps {
  type: LocalizationType;
  title: string;
  rows: LocalizationRow[];
  drafts: Drafts;
}

function LocalizationCard({ type, title, rows, drafts }: LocalizationCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {DESCRIPTIONS[type]} Each save waits for Commit with your other changes; saves made while
          one runs wait their turn.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col divide-y">
        {rows.length === 0 ? (
          <EmptyRows type={type} />
        ) : (
          <LocalizationRowForms rows={rows} drafts={drafts} />
        )}
      </CardContent>
    </Card>
  );
}

function EmptyRows({ type }: { type: LocalizationType }) {
  if (type === "relation") {
    return (
      <EmptyNote>
        No photo has a relation word with a country yet. Give photos places on the Photo page.
      </EmptyNote>
    );
  }
  if (type !== "place") {
    return <EmptyNote>None of the photos list one yet.</EmptyNote>;
  }
  return (
    <EmptyNote>
      No places yet. Add them on the{" "}
      <PluginLink
        to="/places"
        className="text-foreground underline underline-offset-4"
        fallback="Places"
      >
        Places
      </PluginLink>{" "}
      page.
    </EmptyNote>
  );
}
