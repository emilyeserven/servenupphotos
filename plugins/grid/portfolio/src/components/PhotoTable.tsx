import { useNavigate } from "@tanstack/react-router";
import {
  columnVisibilityFeature,
  createColumnHelper,
  createSortedRowModel,
  FlexRender,
  rowSortingFeature,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type Column,
  type ColumnVisibilityState,
  type Header,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, Columns3 } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { StickyTableHeader } from "#components/StickyTableHeader";
import { TableViewMenu } from "#components/TableViewMenu";
import {
  HIDEABLE,
  type HideableColumn,
  type SortColumn,
  type TableSearch,
} from "#utils/table-search";
import { PhotoLightbox } from "@servenup/portfolio/src/components/photo-lightbox";
import { PhotoLocation } from "@servenup/portfolio/src/components/photo-location";
import { PhotoThumbnailButton } from "@servenup/portfolio/src/components/photo-thumbnail";
import {
  type CommonSize,
  sizeParam,
  TABLE_THUMBNAILS,
} from "@servenup/portfolio/src/utils/grid-size";
import {
  DEFAULT_LOCATION_DETAIL,
  LOCATION_DETAILS,
  type LocationDetail,
  locationText,
  parseLocationDetail,
} from "@servenup/portfolio/src/utils/location-detail";
import { Button } from "@servenup/shared/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@servenup/shared/components/ui/popover";
import { exposureSeconds } from "@servenup/shared/utils/camera-filters";
import { shortDate } from "@servenup/shared/utils/dates";
import {
  type CameraSettings,
  type SettingKey,
  settingText,
} from "@servenup/shared/utils/photo-settings";
import type { Photo, PhotoImage } from "@servenup/shared/utils/photos";
import { cn } from "@servenup/shared/utils/utils";

/** A photo with resized versions in R2, which is all the lightbox can show. */
type ImagePhoto = Photo & { image: PhotoImage };

/** Each column's name, in its header and in the Columns menu. */
const LABELS: Record<SortColumn | HideableColumn, string> = {
  image: "Thumbnail",
  title: "Title",
  takenAt: "Taken",
  addedAt: "Added",
  location: "Place",
  camera: "Camera",
  lens: "Lens",
  aperture: "Aperture",
  exposure: "Exposure",
  iso: "ISO",
  focalLength: "Focal length",
};

const features = tableFeatures({
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text },
});

const helper = createColumnHelper<typeof features, Photo>();

/**
 * The table's columns, with the Place column showing as much of each location as `detail` says.
 * Missing values are undefined, rather than null, so they sort last whichever way the column goes.
 */
const columnsFor = (detail: LocationDetail) =>
  helper.columns([
    helper.display({ id: "image", header: "", enableSorting: false }),
    helper.accessor("title", { header: LABELS.title, sortFn: "text", enableHiding: false }),
    helper.accessor("takenAt", { header: LABELS.takenAt, sortFn: "datetime", sortDescFirst: true }),
    helper.accessor((photo) => photo.addedAt ?? undefined, {
      id: "addedAt",
      header: LABELS.addedAt,
      sortFn: "datetime",
      sortDescFirst: true,
      sortUndefined: "last",
    }),
    // Sorted by the English names, whichever way the menu shows them.
    helper.accessor(
      (photo) => (photo.location ? locationText(photo.location.english, detail) : undefined),
      {
        id: "location",
        header: LABELS.location,
        sortFn: "text",
        sortUndefined: "last",
      },
    ),
    helper.accessor("camera", { header: LABELS.camera, sortFn: "text" }),
    helper.accessor((photo) => photo.lens ?? undefined, {
      id: "lens",
      header: LABELS.lens,
      sortFn: "text",
      sortUndefined: "last",
    }),
    helper.accessor((photo) => photo.settings.aperture ?? undefined, {
      id: "aperture",
      header: LABELS.aperture,
      sortFn: "basic",
      sortUndefined: "last",
    }),
    helper.accessor((photo) => exposureSeconds(photo.settings.exposure), {
      id: "exposure",
      header: LABELS.exposure,
      sortFn: "basic",
      sortUndefined: "last",
    }),
    helper.accessor((photo) => photo.settings.iso ?? undefined, {
      id: "iso",
      header: LABELS.iso,
      sortFn: "basic",
      sortUndefined: "last",
    }),
    helper.accessor((photo) => photo.settings.focalLength ?? undefined, {
      id: "focalLength",
      header: LABELS.focalLength,
      sortFn: "basic",
      sortUndefined: "last",
    }),
  ]);

/** The columns for each choice of the View menu, made once. */
const COLUMNS = Object.fromEntries(
  LOCATION_DETAILS.map((detail) => [detail, columnsFor(detail)]),
) as Record<LocationDetail, ReturnType<typeof columnsFor>>;

/** The columns of numbers, lined up on the right so their digits line up. */
const NUMERIC = new Set(["aperture", "exposure", "iso", "focalLength"]);

const DEFAULT_SORT = { id: "takenAt", desc: true };

/** The sort the URL asks for: newest first unless it says otherwise. */
function sortingOf(search: TableSearch): SortingState {
  return [{ id: search.column ?? DEFAULT_SORT.id, desc: search.dir !== "asc" }];
}

/** The URL's search for a sort, leaving out the default, newest first. */
function sortSearchOf([sort = DEFAULT_SORT]: SortingState): TableSearch {
  if (sort.id === DEFAULT_SORT.id && sort.desc) return { column: undefined, dir: undefined };
  return { column: sort.id as SortColumn, dir: sort.desc ? "desc" : "asc" };
}

/** Which columns the URL hides, as the table keeps it. */
function visibilityOf(search: TableSearch): ColumnVisibilityState {
  return Object.fromEntries((search.hide ?? []).map((column) => [column, false]));
}

/** The URL's search for which columns are hidden, leaving it out when none are. */
function hideSearchOf(visibility: ColumnVisibilityState): TableSearch {
  const hide = HIDEABLE.filter((column) => visibility[column] === false);
  return { hide: hide.length > 0 ? hide : undefined };
}

/**
 * The Grid's **Table** view: every photo as a row with its thumbnail, title, when it was taken, its
 * place, camera, lens and camera settings. Clicking a column's name sorts by it (`?column=…&dir=…`),
 * the **Columns** menu hides columns (`?hide=…`) and the **View** menu picks how much of each
 * place it names (`?placeDetail=…`). Clicking a thumbnail or title opens the photo viewer.
 */
export function PhotoTable({
  photos,
  search,
  size,
  shown,
  onShow,
  onClose,
}: {
  photos: Photo[];
  search: TableSearch;
  /** How big the thumbnails are, from the View menu's **Size** (`?size=`). */
  size: CommonSize;
  shown: ImagePhoto | null;
  onShow: (photo: ImagePhoto) => void;
  onClose: () => void;
}) {
  const navigate = useNavigate({ from: "/grid" });
  const sorting = sortingOf(search);
  const columnVisibility = visibilityOf(search);
  const placeDetail = search.placeDetail ?? DEFAULT_LOCATION_DETAIL;

  const table = useTable({
    features,
    columns: COLUMNS[placeDetail],
    data: photos,
    state: { sorting, columnVisibility },
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      void navigate({ search: (prev) => ({ ...prev, ...sortSearchOf(next) }), replace: true });
    },
    onColumnVisibilityChange: (updater) => {
      const next = typeof updater === "function" ? updater(columnVisibility) : updater;
      void navigate({ search: (prev) => ({ ...prev, ...hideSearchOf(next) }), replace: true });
    },
    enableSortingRemoval: false,
    enableMultiSort: false,
  });

  const visibleIds = table.getVisibleLeafColumns().map((column) => column.id as ColumnId);
  const rows = table.getRowModel().rows;
  const tableRef = useRef<HTMLTableElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const headerRows = table.getHeaderGroups().map((group) => (
    <tr key={group.id}>
      {group.headers.map((header) => (
        <HeaderCell key={header.id} header={header} />
      ))}
    </tr>
  ));

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3">
      <div className="flex flex-wrap justify-end gap-2">
        <TableViewMenu
          size={size}
          onSizeChange={(next) =>
            void navigate({
              search: (prev) => ({ ...prev, size: sizeParam("table", next) }),
              replace: true,
            })
          }
          placeDetail={placeDetail}
          onPlaceDetailChange={(detail) =>
            void navigate({
              search: (prev) => ({ ...prev, placeDetail: parseLocationDetail(detail) }),
              replace: true,
            })
          }
        />
        <ColumnsMenu allColumns={table.getAllLeafColumns()} />
      </div>
      <div>
        {/* The header row again, stuck to the top of the window once the table's own scrolls past. */}
        <StickyTableHeader
          tableRef={tableRef}
          scrollerRef={scrollerRef}
          columns={visibleIds.length}
        >
          {headerRows}
        </StickyTableHeader>
        {/* Scrolls sideways on narrow screens rather than squeezing the columns. */}
        <div ref={scrollerRef} className="overflow-x-auto rounded-md border">
          <table ref={tableRef} className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-muted-foreground">{headerRows}</thead>
            <tbody>
              {rows.map((row) => (
                <PhotoRow
                  key={row.id}
                  photo={row.original}
                  columnIds={visibleIds}
                  cell={{ detail: placeDetail, thumbnail: TABLE_THUMBNAILS[size] }}
                  onOpen={onShow}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <PhotoLightbox
        photo={shown}
        photos={rows.map((row) => row.original)}
        onShow={onShow}
        onClose={onClose}
      />
    </div>
  );
}

type PhotoColumn = Column<typeof features, Photo, unknown>;

/** A checkbox for each column that can be hidden, in the order they're shown. */
function ColumnsMenu({ allColumns }: { allColumns: PhotoColumn[] }) {
  const hideable = allColumns.filter((column) => column.getCanHide());
  const hidden = hideable.filter((column) => !column.getIsVisible()).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <Columns3 aria-hidden />
          Columns
          {hidden > 0 && <span className="text-muted-foreground">({hidden} hidden)</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-48 flex-col gap-1 p-2">
        {hideable.map((column) => (
          <label
            key={column.id}
            className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm select-none hover:bg-accent"
          >
            <input
              type="checkbox"
              checked={column.getIsVisible()}
              onChange={column.getToggleVisibilityHandler()}
              className="size-4 cursor-pointer accent-primary"
            />
            {LABELS[column.id as HideableColumn]}
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;

type PhotoHeader = Header<typeof features, Photo, unknown>;

/** A column's name, a button sorting by it when it can be sorted. */
function HeaderCell({ header }: { header: PhotoHeader }) {
  const { column } = header;
  const sorted = column.getIsSorted();
  return (
    <th
      scope="col"
      aria-sort={sorted ? ARIA_SORT[sorted] : undefined}
      className={cn(
        "px-3 py-2 font-medium whitespace-nowrap",
        NUMERIC.has(column.id) && "text-right",
      )}
    >
      {column.getCanSort() ? <SortButton header={header} /> : <FlexRender header={header} />}
    </th>
  );
}

function SortButton({ header }: { header: PhotoHeader }) {
  const sorted = header.column.getIsSorted();
  return (
    <button
      type="button"
      onClick={header.column.getToggleSortingHandler()}
      className={cn(
        "inline-flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5",
        sorted && "text-foreground",
      )}
    >
      <FlexRender header={header} />
      <SortIcon sorted={sorted} />
    </button>
  );
}

function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  if (sorted === "asc") return <ArrowUp aria-hidden />;
  if (sorted === "desc") return <ArrowDown aria-hidden />;
  return <ArrowUpDown aria-hidden className="opacity-50" />;
}

/** A day, such as "Oct 25, 2026". */
function DateCell({ date }: { date: Date }) {
  return <time dateTime={date.toISOString()}>{shortDate(date)}</time>;
}

/** A dash for a value the photo doesn't have. */
const DASH = <span className="text-muted-foreground">—</span>;

type ColumnId = SortColumn | HideableColumn;

/** One setting as a photographer writes it, such as "f/5.6", or a dash when its EXIF didn't say. */
function settingCell(settings: CameraSettings, key: SettingKey): ReactNode {
  return settingText(settings, key) ?? DASH;
}

/** What the cells need besides the photo: how much of its place to name, and the thumbnail's size class. */
interface CellOptions {
  detail: LocationDetail;
  thumbnail: string;
}

const CELL = "px-3 py-2 whitespace-nowrap";
const NUMERIC_CELL = "px-3 py-2 text-right tabular-nums whitespace-nowrap";

/** How each column's cell looks, given the photo and how to open it in the lightbox, if it can be. */
const CELLS: Record<
  ColumnId,
  {
    className: string;
    render: (photo: Photo, open: (() => void) | undefined, options: CellOptions) => ReactNode;
  }
> = {
  image: {
    className: "px-3 py-2",
    render: (photo, open, { thumbnail }) => (
      <PhotoThumbnailButton
        image={photo.image}
        title={photo.title}
        onOpen={open}
        className={thumbnail}
      />
    ),
  },
  title: {
    className: "max-w-56 px-3 py-2",
    render: (photo, open) => <RowTitle title={photo.title} onOpen={open} />,
  },
  takenAt: {
    className: CELL,
    render: (photo) => <DateCell date={photo.takenAt} />,
  },
  addedAt: {
    className: CELL,
    render: (photo) => (photo.addedAt ? <DateCell date={photo.addedAt} /> : DASH),
  },
  location: {
    className: CELL,
    render: (photo, _open, { detail }) =>
      photo.location ? <PhotoLocation location={photo.location} detail={detail} /> : DASH,
  },
  camera: { className: CELL, render: (photo) => photo.camera },
  lens: { className: CELL, render: (photo) => photo.lens ?? DASH },
  aperture: { className: NUMERIC_CELL, render: (photo) => settingCell(photo.settings, "aperture") },
  exposure: { className: NUMERIC_CELL, render: (photo) => settingCell(photo.settings, "exposure") },
  iso: { className: NUMERIC_CELL, render: (photo) => settingCell(photo.settings, "iso") },
  focalLength: {
    className: NUMERIC_CELL,
    render: (photo) => settingCell(photo.settings, "focalLength"),
  },
};

/**
 * A photo's cells for the columns shown. The thumbnail and the title open the photo in the
 * lightbox; photos without resized versions in R2 have nothing to open.
 */
function PhotoRow({
  photo,
  columnIds,
  cell,
  onOpen,
}: {
  photo: Photo;
  columnIds: ColumnId[];
  cell: CellOptions;
  onOpen: (photo: ImagePhoto) => void;
}) {
  const { image } = photo;
  const open = image ? () => onOpen({ ...photo, image }) : undefined;
  return (
    <tr className="border-t" data-photo-id={photo.id}>
      {columnIds.map((id) => (
        <td key={id} className={CELLS[id].className}>
          {CELLS[id].render(photo, open, cell)}
        </td>
      ))}
    </tr>
  );
}

/** The photo's title, a button opening the lightbox when there's an image to show. */
function RowTitle({ title, onOpen }: { title: string; onOpen?: () => void }) {
  if (!onOpen) return <span className="block truncate font-medium">{title}</span>;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="max-w-full cursor-zoom-in truncate text-left font-medium underline-offset-4 outline-none hover:underline focus-visible:underline"
    >
      {title}
    </button>
  );
}
