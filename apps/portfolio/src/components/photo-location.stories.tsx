import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoLocation } from "#components/photo-location";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const location = storyPhotos.find((photo) => photo.location)!.location!;

const meta = { component: PhotoLocation, args: { location } } satisfies Meta<typeof PhotoLocation>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Where a photo was taken, with the rest of the place on hover. */
export const Default: Story = {};

/** Only the city. */
export const City: Story = { args: { detail: "city" } };
