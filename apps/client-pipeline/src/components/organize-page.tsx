import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useAllPhotosRebuild } from "#components/all-photos-rebuild";
import { GroupListCard } from "#components/organize-page/group-list-card";
import { NewGroupCard } from "#components/organize-page/new-group-card";
import { Page } from "#components/page";
import { QueryResult } from "#components/query-result";
import { Card, CardContent } from "#components/ui/card";
import { type GroupKind, type OrganizeResponse, organizeQuery } from "#queries/organize";
import { photosInFlightQuery } from "#queries/photos";
import { dataFolder, settingsQuery } from "#queries/settings";

const PAGES: Record<GroupKind, { title: string; description: string }> = {
  albums: {
    title: "Albums",
    description:
      "Collections of photos, like categories. A photo is usually in one album, an album can be inside one parent album, and each album is its own JSON file. The arrows by each album set the order the portfolio lists them in.",
  },
  tags: {
    title: "Tags",
    description:
      "Labels for photos. A photo can have several tags, and each tag is its own JSON file.",
  },
  genres: {
    title: "Photographic Genres",
    description:
      "The kinds of photography a photo is, such as street, landscape or portrait. A photo can have several genres, a genre can be a subgenre of a broader one, each genre is its own JSON file, and the portfolio can filter by them. Reorganize Genres changes their order, names and subgenres.",
  },
};

/** What a page's own cards are given, such as the Tags plugin's Tag names to fix. */
export interface GroupCardProps {
  /** The albums, tags and genres, once read. */
  organize: OrganizeResponse | undefined;
  /** Reads them again after a save, and rebuilds ALLPHOTOS.json. */
  onSaved: () => void;
}

/** Cards a page adds around the form and the list, such as the Tags plugin's. */
export interface GroupExtraCards {
  /** Drawn above the form, such as Favorite tags. */
  top?: (props: GroupCardProps) => ReactNode;
  /** Drawn between the form and the list, such as Tag names to fix. */
  afterNew?: (props: GroupCardProps) => ReactNode;
}

/** The Albums, Tags or Photographic Genres page: a form to add one, then every one. */
export function GroupPage({ kind, extra }: { kind: GroupKind; extra?: GroupExtraCards }) {
  const page = PAGES[kind];

  return (
    <Page title={page.title} description={page.description}>
      <GitHubGate>
        {(folder) => <GroupCards kind={kind} folder={folder} extra={extra} />}
      </GitHubGate>
    </Page>
  );
}

/** children, given the data folder, once Settings have a GitHub repository and token. */
export function GitHubGate({ children }: { children: (folder: string) => ReactNode }) {
  const settings = useQuery(settingsQuery);
  return (
    <QueryResult query={settings} pendingLabel="Reading settings…">
      {(data) =>
        data.github.repo && data.github.token.set ? (
          children(dataFolder(data.github.folder))
        ) : (
          <Card>
            <CardContent>
              <p className="text-muted-foreground">
                Not set up: add the GitHub repository and token in{" "}
                <Link to="/settings" className="text-foreground underline underline-offset-4">
                  Settings
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        )
      }
    </QueryResult>
  );
}

function GroupCards({
  kind,
  folder,
  extra,
}: {
  kind: GroupKind;
  folder: string;
  extra?: GroupExtraCards;
}) {
  const queryClient = useQueryClient();
  const organize = useQuery(organizeQuery);
  const rebuild = useAllPhotosRebuild(Boolean(organize.data?.pullRequest), () => {
    void organize.refetch();
  });
  const onSaved = () => {
    void organize.refetch();
    void queryClient.invalidateQueries({ queryKey: photosInFlightQuery.queryKey });
    rebuild.afterPush();
  };

  return (
    <>
      {extra?.top?.({ organize: organize.data, onSaved })}
      <NewGroupCard
        kind={kind}
        folder={folder}
        organize={organize.data}
        rebuild={rebuild}
        onSaved={onSaved}
      />
      {extra?.afterNew?.({ organize: organize.data, onSaved })}
      <GroupListCard kind={kind} organize={organize} label={PAGES[kind].title} />
    </>
  );
}
