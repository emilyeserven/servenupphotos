import { type ClockSetting, resolveClock } from "#utils/clock-setting";
import { type ComparePhoto, comparePhotoName } from "#utils/compare-groups";
import { CUSTOM_DATE } from "#utils/photo-fields";
import {
  type Clock,
  type ShiftSide,
  type ShiftZones,
  dayOf,
  minutesBetween,
  photoZone,
  shiftedTime,
} from "#utils/timezone-shift";
import { textOf } from "@servenup/shared/utils/values";

/** A photo that could have been taken on the day being fixed. */
export interface DayPhoto {
  photo: ComparePhoto;
  /** What to call it: its title, or else its file name. */
  name: string;
  /** Its smallest image, for the list. */
  imageUrl?: string;
  /** Its ID, when it has one. */
  id?: number;
  /** What the camera's clock read: the EXIF date, or else the custom one when the EXIF has none. */
  clockTime: string;
  /** The time the portfolio uses now: the custom date, or else the EXIF one. */
  currentTime: string;
}

const EXIF_DATE = /^\d{4}:\d{2}:\d{2} \d{2}:\d{2}/;

function isDate(value: string): boolean {
  return EXIF_DATE.test(value);
}

/** The first of the values that's an exiftool date, or "". */
function firstDate(...values: string[]): string {
  return values.find(isDate) ?? "";
}

/** The photo's smallest image in R2, or else the one the list read. */
function smallImage(photo: ComparePhoto): string | undefined {
  const images = (photo.data.images ?? {}) as Record<string, unknown>;
  const small = textOf(images.xsmall) || textOf(images.small);
  return small || photo.imageUrl;
}

/** The photo as one that could be on the day, or null when it has no date at all. */
function dayPhoto(photo: ComparePhoto): DayPhoto | null {
  const exif = textOf(photo.data.createDate);
  const custom = textOf(photo.data[CUSTOM_DATE]);
  const clockTime = firstDate(exif, custom);
  if (!clockTime) return null;
  const id = photo.data.id;
  return {
    photo,
    name: comparePhotoName(photo),
    imageUrl: smallImage(photo),
    id: typeof id === "number" ? id : undefined,
    clockTime,
    currentTime: firstDate(custom, exif),
  };
}

/** Whether the day ("2016-12-23") is from `from` to `to`, both included; just `from` when `to` is blank or earlier. */
function inRange(day: string, from: string, to: string): boolean {
  const last = to > from ? to : from;
  return day >= from && day <= last;
}

/** Whether the photo's clock time or the time used now falls in the days. */
function isInRange(photo: DayPhoto, from: string, to: string): boolean {
  return inRange(dayOf(photo.clockTime), from, to) || inRange(dayOf(photo.currentTime), from, to);
}

/**
 * The photos whose camera clock or current time is from the day `from` to the day `to`, in the
 * order the camera took them. A photo already fixed onto the next day still shows, so the fix can
 * be changed. None until `from` is picked.
 */
export function photosInRange(photos: DayPhoto[], from: string, to: string): DayPhoto[] {
  if (!from) return [];
  return photos
    .filter((photo) => isInRange(photo, from, to))
    .toSorted((a, b) => a.clockTime.localeCompare(b.clockTime));
}

/** Every photo with a date, as one that could be on the day being fixed. */
export function datedPhotos(photos: ComparePhoto[]): DayPhoto[] {
  return photos.map(dayPhoto).filter((photo): photo is DayPhoto => photo !== null);
}

/** What fixing one photo would do. */
export interface PlannedShift {
  day: DayPhoto;
  side: Exclude<ShiftSide, "skip">;
  /** The local time where it was taken, after the fix. */
  fixedTime: string;
  /** What `customCreateDate` becomes: null when the fixed time is the EXIF one, so none is needed. */
  value: string | null;
  /** How far the time used now moves, in minutes. */
  minutes: number;
}

/** What `customCreateDate` should hold for the fixed time: none when the EXIF date already says it. */
function customValue(day: DayPhoto, fixedTime: string): string | null {
  return textOf(day.photo.data.createDate) === fixedTime ? null : fixedTime;
}

/**
 * What fixing the photo would do, or null when it's left out, the clock isn't worked out yet, or a
 * timezone isn't chosen.
 */
function planOne(
  day: DayPhoto,
  side: ShiftSide,
  zones: ShiftZones,
  clock: Clock | null,
): PlannedShift | null {
  if (side === "skip" || !clock) return null;
  const fixedTime = shiftedTime(day.clockTime, photoZone(side, zones), clock);
  if (!fixedTime) return null;
  const minutes = minutesBetween(day.currentTime, fixedTime);
  return { day, side, fixedTime, value: customValue(day, fixedTime), minutes };
}

/**
 * What fixing each photo would do, for the ones on a side of the change, with the clock the camera
 * kept that session.
 */
export function planShifts(
  photos: DayPhoto[],
  sides: Record<string, ShiftSide>,
  zones: ShiftZones,
  setting: ClockSetting,
): PlannedShift[] {
  const clock = resolveClock(setting, { zones, photos, sides });
  return photos
    .map((day) => planOne(day, sides[day.photo.file.path] ?? "before", zones, clock))
    .filter((plan): plan is PlannedShift => plan !== null);
}

/** Whether the fix moves the photo to another day. */
export function movesDay(plan: PlannedShift): boolean {
  return dayOf(plan.day.currentTime) !== dayOf(plan.fixedTime);
}
