import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ImageOffIcon, RefreshCwIcon, TriangleAlertIcon, ZapIcon } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { ImageLightbox } from "@servenup/client-pipeline/src/components/image-lightbox";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { fixedCrumbs } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { type BucketImage, bucketImagesQuery } from "@servenup/client-pipeline/src/queries/photos";
import { r2IsSetUp, settingsQuery } from "@servenup/client-pipeline/src/queries/settings";
import {
  PUBLISHED,
  type PublishedName,
  isSquare,
  regenerateVersionsMutation,
} from "@servenup/client-pipeline/src/queries/versions";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { count } from "@servenup/shared/utils/words";

export const Route = createFileRoute("/sizes/")({
  component: SizesPage,
  staticData: { wide: true, crumbs: fixedCrumbs("Configuration", "Manage Sizes") },
});

function SizesPage() {
  const settings = useQuery(settingsQuery);

  return (
    <Page
      wide
      title="Manage Sizes"
      description="Every photo in the R2 bucket, its resized versions, and its Square Thumbnail with its preview. Make a missing size, or remake one from the original."
    >
      <QueryResult query={settings} pendingLabel="Reading settings…">
        {(data) =>
          r2IsSetUp(data.r2) ? (
            <SizesCard />
          ) : (
            <Card>
              <CardContent>
                <p className="text-muted-foreground">
                  Not set up: add the R2 bucket, keys and public URL in{" "}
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
    </Page>
  );
}

/** An original JPEG the pipeline uploaded, and which of its resized versions and Square Thumbnail are in the bucket. */
interface PhotoRow {
  original: BucketImage;
  /** The name the photo was uploaded under, without the key's folder and hash. */
  name: string;
  versions: Partial<Record<PublishedName, BucketImage>>;
}

/** The keys the backend writes originals at, capturing the name: photos/<hash>-<name>.jpg. */
const originalKeyPattern = /^photos\/[0-9a-f]{12}(?:-([a-z0-9-]+))?\.jpg$/;

/** Each original in the listing, in its order, with the versions found next to it. */
function photoRows(images: BucketImage[]): PhotoRow[] {
  const byKey = new Map(images.map((image) => [image.key, image]));
  return images.flatMap((image) => photoRow(image, byKey) ?? []);
}

function photoRow(original: BucketImage, byKey: Map<string, BucketImage>): PhotoRow | undefined {
  const match = originalKeyPattern.exec(original.key);
  if (!match) return undefined;
  const stem = original.key.slice(0, -".jpg".length);
  const versions: PhotoRow["versions"] = {};
  for (const version of PUBLISHED) {
    versions[version.name] = byKey.get(`${stem}-${version.name}.webp`);
  }
  return { original, name: `${match[1] ?? "(no name)"}.jpg`, versions };
}

function SizesCard() {
  const bucket = useQuery(bucketImagesQuery);
  const rows = useMemo(() => photoRows(bucket.data?.images ?? []), [bucket.data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sizes</CardTitle>
        <CardDescription>
          {bucket.data ? sizesSummary(rows) : "Listing the bucket from Settings."}
        </CardDescription>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            disabled={bucket.isFetching}
            onClick={() => void bucket.refetch()}
          >
            {bucket.isFetching && <Spinner />}
            Refresh
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <QueryResult query={bucket} pendingLabel="Reading the images in R2…">
          {() =>
            rows.length > 0 ? (
              <SizesTable rows={rows} />
            ) : (
              <EmptyNote>No uploaded photos in this bucket yet.</EmptyNote>
            )
          }
        </QueryResult>
      </CardContent>
    </Card>
  );
}

/** How many photos there are and how many sizes they're missing. */
function sizesSummary(rows: PhotoRow[]): string {
  const photos = count(rows.length, "photo");
  const missing = rows.reduce(
    (sum, row) => sum + PUBLISHED.filter((v) => !row.versions[v.name]).length,
    0,
  );
  if (missing === 0) return `${photos}, every size made.`;
  return `${photos}, ${count(missing, "size")} not made yet.`;
}

/** A size's column heading: its longest edge, or both edges for the square ones. */
function sizeText(version: (typeof PUBLISHED)[number]): string {
  if (isSquare(version)) return `${version.maxEdge}×${version.maxEdge}px`;
  return `${version.maxEdge}px`;
}

function SizesTable({ rows }: { rows: PhotoRow[] }) {
  return (
    <div className="-mx-6 overflow-x-auto px-6">
      <table className="w-full text-sm whitespace-nowrap">
        <thead>
          <tr className="border-b text-left">
            <th scope="col" className="py-2 pr-4 font-medium">
              Image
            </th>
            {PUBLISHED.map((version) => (
              <th key={version.name} scope="col" className="px-2 py-2 text-center font-medium">
                <span className="block">{version.label}</span>
                <span className="text-muted-foreground block text-xs font-normal">
                  {sizeText(version)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <SizesRow key={row.original.key} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Makes versions of one photo, then lists the bucket again so the table shows them. */
function useRegenerate() {
  const queryClient = useQueryClient();
  return useMutation({
    ...regenerateVersionsMutation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bucketImagesQuery.queryKey }),
  });
}

function SizesRow({ row }: { row: PhotoRow }) {
  const all = useRegenerate();
  return (
    <tr className="group border-b last:border-b-0">
      <th scope="row" className="py-2 pr-4 text-left font-normal">
        <div className="flex items-center gap-3">
          <Thumbnail row={row} />
          <div className="flex min-w-0 items-center gap-1">
            <ActionButton
              pending={all.isPending}
              error={all.error}
              idleIcon={<RefreshCwIcon />}
              label={`Remake every size of ${row.name}`}
              title="Remake every size from the original"
              // Shown on hovering the row (always on touch screens), and kept while it works or after it fails.
              className={cn(
                "size-7 shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
                !all.isIdle && !all.isSuccess && "opacity-100",
              )}
              onClick={() => all.mutate({ key: row.original.key })}
            />
            <a
              href={row.original.url}
              target="_blank"
              rel="noreferrer"
              title={row.original.key}
              className="max-w-64 truncate font-mono text-xs hover:underline"
            >
              {row.name}
            </a>
          </div>
        </div>
      </th>
      {PUBLISHED.map((version) => (
        <td key={version.name} className="px-2 py-2 text-center">
          <SizeCell
            row={row}
            version={version.name}
            label={version.label}
            rowPending={all.isPending}
          />
        </td>
      ))}
    </tr>
  );
}

/**
 * The photo's smallest version, at most 50px tall, or a placeholder when it hasn't been made. A
 * fixed-width box keeps the names lined up whatever shape the photo is. Clicking it opens the
 * Medium (1200px) version, or the original when there's no Medium yet.
 */
function Thumbnail({ row }: { row: PhotoRow }) {
  const [open, setOpen] = useState(false);
  const large = largeView(row);
  return (
    <>
      <button
        type="button"
        title={`Show the ${large.label}`}
        onClick={() => setOpen(true)}
        className="focus-visible:ring-ring flex h-[50px] w-[75px] shrink-0 cursor-zoom-in items-center justify-center rounded-md outline-none focus-visible:ring-2"
      >
        <ThumbnailImage key={row.versions.xsmall?.url} image={row.versions.xsmall} />
        <span className="sr-only">Show {row.name} larger</span>
      </button>
      <ImageLightbox
        open={open}
        onClose={() => setOpen(false)}
        title={`${row.name} · ${large.label}`}
        src={freshUrl(large.image)}
        description={`${large.image.key} at full size.`}
      />
    </>
  );
}

/** What clicking a thumbnail shows: the Medium version, or the original until there is one. */
function largeView(row: PhotoRow): { image: BucketImage; label: string } {
  if (row.versions.medium) return { image: row.versions.medium, label: "Medium (1200px) version" };
  return { image: row.original, label: "original" };
}

function ThumbnailImage({ image }: { image?: BucketImage }) {
  const [failed, setFailed] = useState(false);
  if (!image || failed) {
    return (
      <div
        title={image ? "Couldn't load the X-Small version" : "No X-Small version yet"}
        className="bg-muted/40 text-muted-foreground flex size-[50px] items-center justify-center rounded-md border border-dashed"
      >
        <ImageOffIcon className="size-4" aria-hidden />
      </div>
    );
  }
  return (
    <img
      src={freshUrl(image)}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="bg-muted max-h-[50px] max-w-[75px] rounded-md border"
    />
  );
}

/** The image's URL, changed whenever it's remade so the browser fetches the new one, not its cache. */
function freshUrl(image: BucketImage): string {
  return `${image.url}?v=${encodeURIComponent(image.modified)}`;
}

interface SizeCellProps {
  row: PhotoRow;
  version: PublishedName;
  label: string;
  /** Whether every size of the row is being remade, which includes this one. */
  rowPending: boolean;
}

/** How a size's button looks when the size exists (remake) and when it doesn't (make). */
const sizeActions = {
  remake: { verb: "Remake", icon: <RefreshCwIcon />, className: "size-8" },
  make: {
    verb: "Make",
    icon: <ZapIcon />,
    className: "size-8 text-amber-500 hover:text-amber-600",
  },
};

/** Remakes one size of a photo when it exists, or makes it for the first time when it doesn't. */
function SizeCell({ row, version, label, rowPending }: SizeCellProps) {
  const one = useRegenerate();
  const look = row.versions[version] ? sizeActions.remake : sizeActions.make;
  const action = `${look.verb} the ${label} size`;
  return (
    <ActionButton
      pending={one.isPending || rowPending}
      error={one.error}
      idleIcon={look.icon}
      label={`${action} of ${row.name}`}
      title={action}
      className={look.className}
      onClick={() => one.mutate({ key: row.original.key, versions: [version] })}
    />
  );
}

interface ActionButtonProps {
  pending: boolean;
  error: Error | null;
  /** The icon shown while nothing is happening. */
  idleIcon: ReactNode;
  label: string;
  title: string;
  className: string;
  onClick: () => void;
}

/** An icon button that spins while it works and shows a warning, titled with why, if it failed. */
function ActionButton({
  pending,
  error,
  idleIcon,
  label,
  title,
  className,
  onClick,
}: ActionButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      disabled={pending}
      aria-label={label}
      title={error?.message ?? title}
      onClick={onClick}
    >
      {actionIcon(pending, error, idleIcon)}
    </Button>
  );
}

function actionIcon(pending: boolean, error: Error | null, idleIcon: ReactNode): ReactNode {
  if (pending) return <Spinner />;
  if (error) return <TriangleAlertIcon className="text-destructive" />;
  return idleIcon;
}
