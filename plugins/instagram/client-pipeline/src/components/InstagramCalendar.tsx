import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { WeeksSelect, useCalendarWeeks } from "#components/CalendarWeeks";
import { AnchorOutline, GridAnchorControls, useGridAnchors } from "#components/GridAnchor";
import { InstagramFeedPreview } from "#components/InstagramFeedPreview";
import { InstagramFocus } from "#components/InstagramFocus";
import { PhotoPicker } from "#components/InstagramPhotoPicker";
import { DayPostBackdrop, DayPostMark, InstagramPosts } from "#components/InstagramPosts";
import { ScheduleTabs } from "#components/InstagramTabs";
import {
  MarkNotStoredButton,
  NotStoredDay,
  NotStoredDialog,
  useNotStored,
} from "#components/NotStoredPost";
import { DrawerLayout, PhotoDrawer, usePhotoDrawer } from "#components/PhotoDrawer";
import { useInstagramFiles, useSaveInstagramPhotos } from "#hooks/use-instagram-files";
import type { NotStoredPost } from "#queries/not-stored";
import type { AnchorPlace } from "#utils/grid-anchors";
import type { CalendarFiles, CalendarPhoto } from "#utils/instagram-files";
import { calendarWithDays, dayFiles, unsavedDays } from "#utils/instagram-files";
import { notStoredPath, withNotStoredDays } from "#utils/not-stored";
import {
  PHOTO_DRAG_TYPE,
  type Unsaved,
  dateOf,
  moveToDay,
  photosByDay,
} from "#utils/social-schedule";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { PhotoDrawerToggle } from "@servenup/client-pipeline/src/components/photo-drawer-toggle";
import { PhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";
import { PhotoImage } from "@servenup/client-pipeline/src/components/photo-image";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { useDropTarget } from "@servenup/client-pipeline/src/hooks/use-drop-target";
import type { SocialCalendar } from "@servenup/client-pipeline/src/queries/publish";
import { useChangedPhotoFiles } from "@servenup/client-pipeline/src/stores/combined-data";
import {
  calendarDays,
  dayFormat,
  longDayFormat,
} from "@servenup/client-pipeline/src/utils/calendar";
import { isDraft, useUntitledDrafts } from "@servenup/client-pipeline/src/utils/drafts";
import {
  type DayPost,
  instagramPostsByDay,
} from "@servenup/client-pipeline/src/utils/social-post-days";
import { photoName, withoutUndecided } from "@servenup/client-pipeline/src/utils/social-schedule";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { isoDate, parseIsoDate } from "@servenup/shared/utils/dates";
import { count } from "@servenup/shared/utils/words";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
      {children}
    </a>
  );
}

/** Schedules photos to post to Instagram, one a day, on a calendar of the coming weeks. */
export function InstagramCalendar() {
  return <PhotoFiles>{(data) => <DecidedSchedule calendar={data} />}</PhotoFiles>;
}

/**
 * The calendar without the photos set aside as Undecided, which the page doesn't show, each with
 * its day from the committed Instagram files.
 */
function DecidedSchedule({ calendar }: { calendar: SocialCalendar }) {
  const changed = useChangedPhotoFiles();
  const { committed } = useInstagramFiles();
  const { photos, undecided } = useMemo(
    () => withoutUndecided(calendar.photos, changed),
    [calendar.photos, changed],
  );
  const decided = useMemo(
    () => calendarWithDays({ ...calendar, photos }, committed),
    [calendar, photos, committed],
  );
  return <Schedule calendar={decided} undecided={undecided} />;
}

/**
 * The days moved on the calendar since the last commit, and a way to move more: each move is saved
 * in the Instagram plugin's files as a change waiting for Commit, which the sync button counts.
 */
function useUnsavedDates(photos: CalendarPhoto[]) {
  const { current } = useInstagramFiles();
  const { save, error } = useSaveInstagramPhotos();
  const unsaved = useMemo(() => unsavedDays(photos, current), [photos, current]);
  const update = (next: Unsaved) => save(dayFiles(photos, next, current));
  return { unsaved, update, error };
}

/**
 * Each day's Instagram posts from the photos' Social media posts, gallery and in flight photos
 * alike, with the changes the app keeps for Commit made over the files read for the calendar.
 */
function useInstagramPosts(photos: CalendarPhoto[]) {
  const changed = useChangedPhotoFiles();
  return useMemo(() => instagramPostsByDay(photos, changed), [photos, changed]);
}

function Schedule({ calendar, undecided }: { calendar: CalendarFiles; undecided: number }) {
  const { unsaved, update, error } = useUnsavedDates(calendar.photos);
  const posts = useInstagramPosts(calendar.photos);
  const notStored = useNotStored();
  const [weekOffset, setWeekOffset] = useState(0);
  const { weeks, setWeeks } = useCalendarWeeks();
  const [picking, setPicking] = useState<string | null>(null);
  const drawer = usePhotoDrawer();
  // Read the clock once, so the calendar doesn't shift under a drag at midnight.
  const [now] = useState(() => new Date());
  const today = isoDate(now);

  const byDay = photosByDay(calendar.photos, unsaved);
  const rowDays = withNotStoredDays(byDay, notStored);
  const anchors = useGridAnchors(calendar.photos, rowDays);
  const { places } = anchors;
  const days = calendarDays(now, weekOffset, weeks);
  const schedule = (photo: CalendarPhoto, day: string | null) =>
    update(moveToDay(unsaved, byDay, photo, day));
  /** Moves the photo at path to day, unless a Not Stored post holds that day. */
  const dropPhoto = (path: string, day: string) => {
    const dropped = calendar.photos.find((p) => p.path === path);
    if (dropped && !notStored.has(day)) schedule(dropped, day);
  };

  return (
    <div className="flex flex-col gap-4">
      <SourceNote calendar={calendar} undecided={undecided} />
      {error && <ErrorNote error={error} />}
      <InstagramFocus photos={calendar.photos} />
      <ScheduleTabs
        calendar={
          <DrawerLayout
            drawer={
              drawer.open && (
                <PhotoDrawer
                  photos={calendar.photos}
                  unsaved={unsaved}
                  byDay={byDay}
                  notStored={notStored}
                  days={days}
                  today={today}
                  onSchedule={schedule}
                  onClose={drawer.toggle}
                />
              )
            }
          >
            <CalendarGrid
              days={days}
              today={today}
              weekOffset={weekOffset}
              onWeekOffset={setWeekOffset}
              byDay={byDay}
              notStored={notStored}
              posts={posts}
              unsaved={unsaved}
              onOpen={setPicking}
              onDropPhoto={dropPhoto}
              places={places}
              weeksSelect={<WeeksSelect weeks={weeks} onWeeks={setWeeks} />}
              drawerToggle={<PhotoDrawerToggle open={drawer.open} onToggle={drawer.toggle} />}
            />
            <InstagramPosts postsByDay={posts} today={today} />
          </DrawerLayout>
        }
        feed={
          <InstagramFeedPreview
            byDay={byDay}
            notStored={notStored}
            posts={posts}
            today={today}
            onDropPhoto={dropPhoto}
            places={places}
          />
        }
      />
      <DayPicker
        day={picking}
        onClose={() => setPicking(null)}
        byDay={byDay}
        notStored={notStored}
        photos={calendar.photos}
        unsaved={unsaved}
        anchors={anchors}
        onSchedule={schedule}
      />
    </div>
  );
}

interface DayPickerProps {
  /** The day picked on the calendar, or null when none is. */
  day: string | null;
  onClose: () => void;
  byDay: Map<string, CalendarPhoto>;
  /** Each day's Not Stored post, by day. */
  notStored: Map<string, NotStoredPost>;
  photos: CalendarPhoto[];
  unsaved: Unsaved;
  anchors: ReturnType<typeof useGridAnchors>;
  /** Puts photo on day, or takes it off the calendar when day is null. */
  onSchedule: (photo: CalendarPhoto, day: string | null) => void;
}

/** The picked day's photo picker, or its Not Stored post's dialog when it has one and no photo. */
function DayPicker({
  day,
  onClose,
  byDay,
  notStored,
  anchors,
  onSchedule,
  ...rest
}: DayPickerProps) {
  return (
    <DayDialogs
      day={day}
      notStored={byDay.has(day ?? "") ? undefined : notStored.get(day ?? "")}
      onClose={onClose}
    >
      {(open) => (
        <PhotoPicker
          day={open}
          byDay={byDay}
          {...rest}
          onClose={onClose}
          footer={(photo) => <GridAnchorControls photo={photo} anchors={anchors} />}
          emptyFooter={(empty) => <MarkNotStoredButton day={empty} onDone={onClose} />}
          onSchedule={(photo, to) => {
            onSchedule(photo, to);
            onClose();
          }}
        />
      )}
    </DayDialogs>
  );
}

interface DayDialogsProps {
  /** The day picked on the calendar, or null when none is. */
  day: string | null;
  /** The day's Not Stored post, when it has one and no photo. */
  notStored: NotStoredPost | undefined;
  onClose: () => void;
  /** The photo picker, open on day (or closed, given null). */
  children: (day: string | null) => ReactNode;
}

/** A picked day's dialog: its Not Stored post's own, or else the photo picker. */
function DayDialogs({ day, notStored, onClose, children }: DayDialogsProps) {
  return (
    <>
      <NotStoredDialog post={notStored} onClose={onClose} />
      {children(notStored ? null : day)}
    </>
  );
}

/**
 * How many of photos are drafts, with untitled photos kept as drafts, and how many others are in
 * flight, not in ALLPHOTOS.json on the base branch yet.
 */
function photoCounts(photos: CalendarPhoto[], untitledDrafts: boolean) {
  const draft = (photo: CalendarPhoto) => untitledDrafts && isDraft(photo.data);
  return {
    drafts: photos.filter(draft).length,
    inFlight: photos.filter((photo) => !photo.inAllPhotos && !draft(photo)).length,
  };
}

/** ", and N drafts…" after the photo counts, when there are any. */
function DraftCount({ drafts }: { drafts: number }) {
  if (drafts === 0) return null;
  return <>, and {count(drafts, "draft")} without a title, which the portfolio doesn't show</>;
}

/** " Undecided photos (N) aren't shown." after the photo counts, when there are any. */
function UndecidedCount({ undecided }: { undecided: number }) {
  if (undecided === 0) return null;
  return (
    <> {count(undecided, "Undecided photo")} set aside on Photos in Flight aren&apos;t shown.</>
  );
}

/** Where the photos come from, and anything that keeps saving from working. */
function SourceNote({ calendar, undecided }: { calendar: CalendarFiles; undecided: number }) {
  const { pullRequest } = calendar;
  const { inFlight, drafts } = photoCounts(calendar.photos, useUntitledDrafts());
  return (
    <div className="text-muted-foreground flex flex-col gap-1 text-sm">
      <p>
        Photos to pick from are the {count(calendar.photos.length, "photo file")} on{" "}
        <code>{calendar.branch}</code>
        {pullRequest && (
          <>
            {" "}
            (<ExternalLink href={pullRequest.url}>pull request #{pullRequest.number}</ExternalLink>)
          </>
        )}
        , {inFlight} of them in flight and not in <AllPhotosName calendar={calendar} /> on the base
        branch yet
        <DraftCount drafts={drafts} />. Moving a photo is kept as a change waiting until you{" "}
        <strong>Commit</strong> from the sync button at the top right, which saves the days in the
        Instagram files beside them.
        <UndecidedCount undecided={undecided} />
      </p>
      <Unreadable calendar={calendar} />
    </div>
  );
}

function AllPhotosName({ calendar: { allPhotos } }: { calendar: CalendarFiles }) {
  if (!allPhotos.fileUrl) return <code>ALLPHOTOS.json</code>;
  return <ExternalLink href={allPhotos.fileUrl}>ALLPHOTOS.json</ExternalLink>;
}

function Unreadable({ calendar: { unreadable } }: { calendar: CalendarFiles }) {
  if (unreadable.length === 0) return null;
  return (
    <ErrorNote
      error={`${count(unreadable.length, "photo file")} couldn't be read, so nothing can be committed: ${unreadable.map((f) => `${f.path} (${f.error})`).join(", ")}`}
    />
  );
}

interface CalendarGridProps {
  days: string[];
  today: string;
  weekOffset: number;
  onWeekOffset: (offset: number) => void;
  byDay: Map<string, CalendarPhoto>;
  /** Each day's Not Stored post, by day. */
  notStored: Map<string, NotStoredPost>;
  /** Each day's posts from the photos' Social media posts. */
  posts: Map<string, DayPost[]>;
  unsaved: Unsaved;
  onOpen: (day: string) => void;
  onDropPhoto: (path: string, day: string) => void;
  /** Where each photo stands in the rows worked out from the Grid Anchor, by file path. */
  places: Map<string, AnchorPlace>;
  /** The menu that picks how many weeks are shown, before the week buttons. */
  weeksSelect: ReactNode;
  /** The button that opens and closes the photo drawer, after the week buttons. */
  drawerToggle: ReactNode;
}

function CalendarGrid(props: CalendarGridProps) {
  const { days, today, byDay, notStored, posts, unsaved, onOpen, onDropPhoto, places } = props;
  return (
    <>
      <WeekNav
        days={days}
        today={today}
        weekOffset={props.weekOffset}
        onWeekOffset={props.onWeekOffset}
        weeksSelect={props.weeksSelect}
        drawerToggle={props.drawerToggle}
      />
      <div className="grid grid-cols-7 gap-1 sm:gap-2" role="grid" aria-label="Instagram calendar">
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="text-muted-foreground text-center text-xs font-medium">
            {weekday}
          </div>
        ))}
        {days.map((day) => {
          const photo = byDay.get(day);
          const notStoredPost = notStored.get(day);
          return (
            <Day
              key={day}
              day={day}
              today={today}
              photo={photo}
              notStored={notStoredPost}
              posts={posts.get(day)}
              unsaved={photo !== undefined && dateOf(unsaved, photo) !== photo.day}
              onOpen={() => onOpen(day)}
              onDropPhoto={(path) => onDropPhoto(path, day)}
              place={places.get(photo?.path ?? notStoredPath(day))}
            />
          );
        })}
      </div>
    </>
  );
}

/** The parts of the calendar's props the week buttons above it use. */
type WeekNavProps = Pick<
  CalendarGridProps,
  "days" | "today" | "weekOffset" | "onWeekOffset" | "weeksSelect" | "drawerToggle"
>;

/** The days shown, with buttons to page a week at a time. */
function WeekNav(props: WeekNavProps) {
  const { days, today, weekOffset, onWeekOffset, weeksSelect, drawerToggle } = props;
  const first = parseIsoDate(days[0] ?? today);
  const last = parseIsoDate(days.at(-1) ?? today);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <SectionTitle as="h2" size="lg">
        {dayFormat.format(first)} – {dayFormat.format(last)}
      </SectionTitle>
      <div className="flex flex-wrap items-center gap-1">
        {weeksSelect}
        <Button
          variant="outline"
          size="icon"
          aria-label="Earlier week"
          onClick={() => onWeekOffset(weekOffset - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <Button variant="outline" disabled={weekOffset === 0} onClick={() => onWeekOffset(0)}>
          This week
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Later week"
          onClick={() => onWeekOffset(weekOffset + 1)}
        >
          <ChevronRightIcon />
        </Button>
        {drawerToggle}
      </div>
    </div>
  );
}

interface DayProps {
  day: string;
  today: string;
  photo: CalendarPhoto | undefined;
  /** The day's Not Stored post, shown when it has no photo. */
  notStored: NotStoredPost | undefined;
  /** The day's posts from the photos' Social media posts, if any. */
  posts: DayPost[] | undefined;
  /** Whether the photo on this day isn't saved there yet. */
  unsaved: boolean;
  onOpen: () => void;
  onDropPhoto: (path: string) => void;
  /** Where the day's photo stands in a Grid Anchor group, if it's in one. */
  place: AnchorPlace | undefined;
}

/** A day's box: dimmed in the past, ringed today and while a photo is dragged over it. */
function dayClass(day: string, today: string, over: boolean) {
  return cn(
    "relative flex aspect-square flex-col overflow-hidden rounded-md border",
    day < today && "opacity-60",
    day === today && "border-primary ring-primary/40 ring-2",
    over && "ring-ring ring-2",
  );
}

/** One day of the calendar: a drop target holding its photo, or a button to pick one. */
function Day({ day, today, photo, posts, notStored, onDropPhoto, place, ...rest }: DayProps) {
  const { over, handlers } = useDropTarget(PHOTO_DRAG_TYPE, onDropPhoto);
  return (
    <div role="gridcell" className={dayClass(day, today, over)} {...handlers}>
      <DayNumber
        day={day}
        today={today}
        onPhoto={photo !== undefined || !!posts?.[0]?.photo.image}
      />
      <DayPostMark posts={posts} />
      <AnchorOutline place={place} />
      <DayBody day={day} photo={photo} notStored={notStored} posts={posts} {...rest} />
    </div>
  );
}

type DayBodyProps = Pick<DayProps, "day" | "photo" | "notStored" | "posts" | "unsaved" | "onOpen">;

/** What fills a day: its photo, its Not Stored post, or a button to pick a photo. */
function DayBody({ day, photo, notStored, posts, unsaved, onOpen }: DayBodyProps) {
  const label = longDayFormat.format(parseIsoDate(day));
  if (photo) {
    return <ScheduledPhoto photo={photo} label={label} unsaved={unsaved} onOpen={onOpen} />;
  }
  if (notStored) return <NotStoredDay post={notStored} label={label} onOpen={onOpen} />;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="text-muted-foreground hover:bg-accent hover:text-accent-foreground relative flex size-full items-center justify-center transition-colors"
      aria-label={`${label}: pick a photo`}
    >
      <DayPostBackdrop posts={posts} />
      <PlusIcon className="relative size-4" />
    </button>
  );
}

/** The day of the month, with the month on the 1st and today. */
function DayNumber({ day, today, onPhoto }: { day: string; today: string; onPhoto: boolean }) {
  const date = parseIsoDate(day);
  const withMonth = date.getDate() === 1 || day === today;
  return (
    <span
      className={cn(
        "pointer-events-none absolute top-0.5 left-0.5 z-10 rounded px-1 text-[10px] font-medium whitespace-nowrap sm:top-1 sm:left-1 sm:text-xs",
        onPhoto ? "bg-background/80" : "text-muted-foreground",
      )}
    >
      {withMonth ? dayFormat.format(date) : date.getDate()}
    </span>
  );
}

interface ScheduledPhotoProps {
  photo: CalendarPhoto;
  label: string;
  unsaved: boolean;
  onOpen: () => void;
}

/** A day's photo, which can be dragged to another day or clicked to change. */
function ScheduledPhoto({ photo, label, unsaved, onOpen }: ScheduledPhotoProps) {
  return (
    <button
      type="button"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(PHOTO_DRAG_TYPE, photo.path);
        event.dataTransfer.effectAllowed = "move";
      }}
      onClick={onOpen}
      className="size-full cursor-grab active:cursor-grabbing"
      aria-label={`${label}: ${photoName(photo)}. Change or remove`}
      title={photoName(photo)}
    >
      <PhotoImage photo={photo} />
      {unsaved && (
        <span className="bg-primary absolute right-1 bottom-1 size-2 rounded-full">
          <span className="sr-only">Not saved</span>
        </span>
      )}
    </button>
  );
}
