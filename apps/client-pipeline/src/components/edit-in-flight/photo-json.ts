import { type UseQueryResult } from "@tanstack/react-query";
import {
  chosenPlaces,
  type PhotoDetails,
  TEXT_FIELDS,
  savedDetails,
  withDetails,
} from "@/components/photo-details";
import {
  picksChanged,
  type Pick,
  savedPicks,
  withPickedSimilar,
} from "@/components/related-photos/picks";
import { type PhotoGroups, sameGroups, savedGroups, withGroups } from "@/queries/organize";
import {
  type InFlightFileRead,
  type InFlightImages,
  type InFlightRead,
  type PublishedFile,
  type PublishedResponse,
  type UpdateResult,
} from "@/queries/photos";
import {
  savedThumbnailCrop,
  squareThumbnailUrl,
  thumbnailCropField,
  thumbnailPreviewUrl,
  thumbnailUrlWithCrop,
} from "@/queries/versions";
import { canonicalJson } from "@/utils/combined";
import { type Crop, sameCrop } from "@/utils/crop";
import { jsonFileName } from "@/utils/file-name";
import { isLowerTier, withLowerTier } from "@/utils/lower-tier";
import { UNDECIDED } from "@/utils/photo-fields";
import { type ReEditDraft, reEditChanged, withReEdit } from "@/utils/re-edit";
import { type SocialPostDraft, socialPostsChanged, withSocialPosts } from "@/utils/social-posts";
import { isObject } from "@shared/utils/values";

/**
 * A photo JSON file in the pull request, or one already in the portfolio that the pull request
 * doesn't change yet (status `published`), with the image in R2 it can be edited from.
 */
export interface Editable {
  file: InFlightFileRead;
  /** The photo's JSON object as the pull request has it. */
  data: PhotoJson;
  image: { key: string; url: string };
}

/**
 * A photo JSON file whose image R2 doesn't have, such as one saved before its upload finished, so
 * the Photo page offers to upload it rather than edit it.
 */
export interface MissingImage {
  file: InFlightFileRead;
  /** The photo's JSON object as the pull request, or the portfolio, has it. */
  data: PhotoJson;
  missingImage: true;
}

/** What the Photo page edits from: a photo with its image in R2, or one whose image is missing. */
export type EditTarget = Editable | MissingImage;

/** Whether the photo's image is missing from R2, so it has to be uploaded before it can be edited. */
export function isMissingImage(target: EditTarget): target is MissingImage {
  return "missingImage" in target;
}

/** A photo JSON file's object, with its `images` when it has them. */
export type PhotoJson = Record<string, unknown> & { images?: Record<string, unknown> };

/** Whether the photo is already in the portfolio and not in the pull request yet. */
export function isPublished(file: InFlightFileRead): boolean {
  return file.status === "published";
}

/**
 * Why the file at path can't be edited, or what to edit it from. A file only waiting for Commit,
 * with no pull request open yet, is edited like one in the pull request.
 */
export function findEditable(data: InFlightRead, path: string): EditTarget | string {
  const file = data.files.find((f) => f.path === path);
  if (!file) return `${path} isn't in the photo data pull request or waiting for Commit anymore.`;
  return fileProblem(file) ?? withImage(file, data.images, path);
}

/** The file with its image in R2, marked missing when R2 was searched and doesn't have it, or why R2 couldn't be searched. */
function withImage(
  file: InFlightFileRead,
  images: InFlightImages,
  path: string,
): EditTarget | string {
  const image = images.byPath[path];
  const data = file.data as PhotoJson;
  if (image) return { file, data, image };
  if (!images.checked) return images.message ?? "Couldn't check R2 for its photo.";
  return { file, data, missingImage: true };
}

/** Why the file's JSON can't be edited, or undefined when it can. */
function fileProblem(file: InFlightFileRead): string | undefined {
  if (file.error) return file.error;
  return isObject(file.data) ? undefined : `${file.path} isn't a JSON object.`;
}

/** Why the file at path, already in the portfolio, can't be edited, or what to edit it from. */
function findPublished(data: PublishedResponse, path: string): EditTarget | string {
  const file = data.files.find((f) => f.path === path);
  if (!file) return `${path} isn't in the photo data pull request or on ${data.branch}.`;
  return publishedProblem(file) ?? withImage(file, data.images, path);
}

/** Why a file already in the portfolio can't be edited, or undefined when it can. */
function publishedProblem(file: PublishedFile): string | undefined {
  if (file.inFlight === "removed") {
    return `${file.path} is removed in the photo data pull request, so it can't be edited.`;
  }
  return fileProblem(file);
}

/** Whether the pull request has the file at path, so it's edited from there. */
export function inPullRequest(inFlight: InFlightRead, path: string): boolean {
  return inFlight.files.some((f) => f.path === path);
}

/** The file at path on the base branch to edit, why it can't be, or null while it's read. */
export function fromBase(
  published: UseQueryResult<PublishedResponse>,
  path: string,
): EditTarget | string | null {
  if (published.isError) return published.error.message;
  return published.data ? findPublished(published.data, path) : null;
}

/** The versions cut from the Square Thumbnail's crop, by their key in `images`, with where R2 has each. */
const SQUARE_URLS = { thumbnail: squareThumbnailUrl, thumbnailpreview: thumbnailPreviewUrl };

type SquareName = keyof typeof SQUARE_URLS;

/** The images cut from the Square Thumbnail crop: the thumbnail and its preview. */
export const SQUARE_NAMES = Object.keys(SQUARE_URLS) as SquareName[];

/** The URL of each image cut from the Square Thumbnail crop. */
export type SquareUrls = Record<SquareName, string>;

/** data with its square versions' URLs marked with crop, and crop saved as their `thumbnailcrop`. */
export function withSquares(data: PhotoJson, urls: SquareUrls, crop: Crop): PhotoJson {
  return {
    ...data,
    images: { ...data.images, ...markedUrls(urls, crop), thumbnailcrop: thumbnailCropField(crop) },
  };
}

/** data with crop, the square its square versions were cut from, saved as their `thumbnailcrop` when it isn't yet. */
function withCropField(data: PhotoJson, crop: Crop | null): PhotoJson {
  if (!crop || !hasThumbnail(data) || savedThumbnailCrop(data.images)) return data;
  return { ...data, images: { ...data.images, thumbnailcrop: thumbnailCropField(crop) } };
}

/** urls, each marked with crop. */
export function markedUrls(urls: SquareUrls, crop: Crop): SquareUrls {
  const marked = SQUARE_NAMES.map((name) => [name, thumbnailUrlWithCrop(urls[name], crop)]);
  return Object.fromEntries(marked) as SquareUrls;
}

/** The square versions' URLs saved in data, or else the ones next to the photo's image in R2. */
export function squareUrls(data: PhotoJson, imageUrl: string): SquareUrls {
  const urls = SQUARE_NAMES.map((name) => [
    name,
    savedUrl(data.images?.[name]) ?? SQUARE_URLS[name](imageUrl),
  ]);
  return Object.fromEntries(urls) as SquareUrls;
}

function savedUrl(value: unknown): string | undefined {
  return typeof value === "string" && value ? value : undefined;
}

/** Whether saving would remake the square versions; a photo saved before Square Thumbnails or Thumbnail Previews gets them even without a new crop. */
export function cropChanged(crop: Crop | null, baseline: Crop | null, saved: PhotoJson): boolean {
  if (!crop || !baseline) return false;
  return !sameCrop(crop, baseline) || !hasThumbnail(saved);
}

function hasThumbnail(saved: PhotoJson): boolean {
  return SQUARE_NAMES.every((name) => savedUrl(saved.images?.[name]));
}

/** Whether the title, place name, places, custom city or country, no-GPS mark, or comment differs from the ones saved in data. */
function detailsChanged(data: PhotoJson, details: PhotoDetails): boolean {
  return locationChanged(data, details) || describingChanged(data, details);
}

/** The text fields the Photo page's Location section edits. */
const LOCATION_TEXT: readonly (keyof PhotoDetails)[] = [
  "placeName",
  "customCity",
  "customState",
  "customCountry",
  "customGpsPosition",
];

/** Which of details' text fields differ from the ones saved in data. */
function changedText(data: PhotoJson, details: PhotoDetails) {
  const next = withDetails({}, details);
  return TEXT_FIELDS.filter((key) => next[key] !== (data[key] ?? null));
}

/** Whether where the photo was taken (its GPS position, places, city, state or country) differs from data. */
export function locationChanged(data: PhotoJson, details: PhotoDetails): boolean {
  return (
    changedText(data, details).some((key) => LOCATION_TEXT.includes(key)) ||
    placesChanged(data, details) ||
    noGpsChanged(data, details)
  );
}

/** Whether the title, date, comment, alt text or notes differ from the ones saved in data. */
export function describingChanged(data: PhotoJson, details: PhotoDetails): boolean {
  return changedText(data, details).some((key) => !LOCATION_TEXT.includes(key));
}

/** Whether the mark for a photo that won't have a GPS position differs from the one saved in data. */
function noGpsChanged(data: PhotoJson, details: PhotoDetails): boolean {
  return details.noGps !== savedDetails(data).noGps;
}

/** Whether the chosen places differ from the ones saved in data. */
function placesChanged(data: PhotoJson, details: PhotoDetails): boolean {
  const saved = savedDetails(data).places;
  return canonicalJson(chosenPlaces(details.places)) !== canonicalJson(saved);
}

/**
 * What the Photo page edits besides the crop: the details, albums and tags, social media posts, the
 * re-edit mark, the Lower Tier mark, the hand-picked related photos, and the fields the camera overrides change once they're applied (null until they are).
 */
export interface EditedFields {
  details: PhotoDetails;
  groups: PhotoGroups;
  socialPosts: SocialPostDraft[];
  reEdit: ReEditDraft;
  /** Whether the photo is marked Lower Tier, saved as its `lowerTier`. */
  lowerTier: boolean;
  /** The photos picked by hand for its More like this drawer, in order, with their notes. */
  pickedSimilar: Pick[];
  overrides: Record<string, unknown> | null;
}

/** Which of the edited fields differ from the ones saved in data; overrides counts once they change anything. */
export function changedFields(data: PhotoJson, fields: EditedFields): (keyof EditedFields)[] {
  const checks: Record<keyof EditedFields, () => boolean> = {
    overrides: () => fields.overrides !== null,
    details: () => detailsChanged(data, fields.details),
    groups: () => !sameGroups(savedGroups(data), fields.groups),
    socialPosts: () => socialPostsChanged(data, fields.socialPosts),
    reEdit: () => reEditChanged(data, fields.reEdit),
    lowerTier: () => fields.lowerTier !== isLowerTier(data),
    pickedSimilar: () => picksChanged(savedPicks(data), fields.pickedSimilar),
  };
  return (Object.keys(checks) as (keyof EditedFields)[]).filter((name) => checks[name]());
}

/**
 * The file name, without .json, that a new title moves the file to, or undefined when it keeps its
 * name: the title is unchanged, the new name is the same, or the file is already in the portfolio.
 */
export function newFileName(
  file: InFlightFileRead,
  saved: PhotoJson,
  title: string,
): string | undefined {
  if (file.status !== "added" || !titleChanged(saved, title)) return undefined;
  const name = jsonFileName(title, photoFile(saved));
  return `${name}.json` === fileName(file.path) ? undefined : name;
}

/** Whether the title being saved differs from the saved one. */
export function titleChanged(saved: PhotoJson, title: string): boolean {
  return title.trim() !== savedDetails(saved).title.trim();
}

/** Whether saving gives an untitled photo its title, which also takes it out of the Undecided queue. */
export function namesUntitled(saved: PhotoJson, title: string): boolean {
  return !savedDetails(saved).title.trim() && title.trim() !== "";
}

/** data out of the Undecided queue when the save names an untitled photo that was set aside in its file. */
function withNamed(saved: PhotoJson, title: string, data: PhotoJson): PhotoJson {
  if (saved[UNDECIDED] === undefined || !namesUntitled(saved, title)) return data;
  return { ...data, [UNDECIDED]: null };
}

/** The photo's original file name, as saved in its JSON. */
export function photoFile(saved: PhotoJson): string {
  return typeof saved.file === "string" ? saved.file : "";
}

/**
 * What saving would do: the crop to remake the square versions from, if they need it, and the JSON to
 * write, which saves baseline as the square versions' crop when they're kept and it isn't saved yet.
 */
export function saveRequest(
  saved: PhotoJson,
  { details, groups, socialPosts, reEdit, lowerTier, pickedSimilar, overrides }: EditedFields,
  crop: Crop | null,
  baseline: Crop | null,
  remakeSquares: boolean,
): SaveRequest {
  const grouped = withGroups(withDetails(saved, details), groups);
  const edited = withPickedSimilar(
    withLowerTier(withReEdit(withSocialPosts(grouped, socialPosts), reEdit), lowerTier),
    pickedSimilar,
  );
  const data = withNamed(saved, details.title, { ...edited, ...overrides });
  return remakeSquares ? { crop, data } : { crop: null, data: withCropField(data, baseline) };
}

/** The JSON a save request would write, with its square versions marked with the new crop. */
export function nextJson({ crop, data }: SaveRequest, imageUrl: string): PhotoJson {
  return crop ? withSquares(data, squareUrls(data, imageUrl), crop) : data;
}

/** What one save sends: the new crop when it moved, and the photo's new JSON. */
export interface SaveRequest {
  /** The crop to remake the square versions from, or null to leave them as they are. */
  crop: Crop | null;
  /** The JSON to save, with the new Square Thumbnail marked in it when there's a crop. */
  data: PhotoJson;
  /** A new file name, without .json, to move the file to. */
  name?: string;
  /** Whether it names an untitled photo, so its Undecided mark is cleared too. */
  named?: boolean;
}

/** data with the file at `from` moved to the updated file's path. */
export function renamedInFlight(
  data: InFlightRead,
  from: string,
  updated: UpdateResult,
): InFlightRead {
  const { [from]: image, ...byPath } = data.images.byPath;
  return {
    ...data,
    files: data.files.map((f) =>
      // A renamed file is pending, so it has no page on GitHub until Commit.
      f.path === from ? { ...f, path: updated.path, fileUrl: "", pending: true } : f,
    ),
    images: { ...data.images, byPath: image ? { ...byPath, [updated.path]: image } : byPath },
  };
}

/** The URLs of the square versions R2 answered with. */
export function madeUrls(made: Partial<Record<string, { url: string }>>): Partial<SquareUrls> {
  const urls = SQUARE_NAMES.flatMap((name) => (made[name] ? [[name, made[name].url]] : []));
  return Object.fromEntries(urls) as Partial<SquareUrls>;
}

/** The last part of a repository path. */
export function fileName(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}
