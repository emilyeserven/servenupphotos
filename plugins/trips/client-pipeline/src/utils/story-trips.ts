import { tripDays, type TripDay } from "#utils/trip-days";
import { storyDraft, type StoryDraft } from "#utils/trip-story";
import { storyCombinedPhotos, storyPlaces } from "@servenup/client-pipeline/src/utils/story-data";

// A sample trip day for the pipeline's Storybook stories (docs/storybook.md), from the committed
// photos.

const days = tripDays(storyCombinedPhotos, storyPlaces);

/** The committed day with the most photos. */
export const storyTripDay: TripDay = days.reduce(
  (most, day) =>
    day.photos.length + day.loose.length > most.photos.length + most.loose.length ? day : most,
  days[0]!,
);

/** That day's story before anything is written. */
export const storyTripDraft: StoryDraft = storyDraft(storyTripDay, undefined);
