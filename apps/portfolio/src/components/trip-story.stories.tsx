import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TripStory } from "#components/trip-story";
import { pageTexts, storyDays, type TripPage } from "#utils/trip-pages";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const [a, b, c] = storyPhotos;

/** A two-day trip page written for the story. */
const page: TripPage = {
  id: "kyoto",
  name: "Kyoto",
  start: "2024-04-10",
  end: "2024-04-11",
  days: [
    {
      day: "2024-04-10",
      intro: "We arrived in the afternoon and walked straight to the river.",
      photos: [{ id: a!.id, text: "The first look at the river.", withNext: true }, { id: b!.id }],
      stops: [{ name: "Kamo River", kind: "visit", note: "Walked along the banks." }],
    },
    { day: "2024-04-11", photos: [{ id: c!.id, text: "Up before sunrise.", textSide: "left" }] },
  ],
};

const meta = {
  component: TripStory,
  args: { days: storyDays(page, storyPhotos), texts: pageTexts(page, storyPhotos), onOpen: fn() },
} satisfies Meta<typeof TripStory>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A trip's days, each with its intro, photos, texts and stops. */
export const Default: Story = {};
