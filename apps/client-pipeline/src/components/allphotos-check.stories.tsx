import type { Meta, StoryObj } from "@storybook/react-vite";
import { AllPhotosGate } from "#components/allphotos-check";
import { storyCombinedPhotos } from "#utils/story-data";

const entry = storyCombinedPhotos[0]!;

const meta = {
  component: AllPhotosGate,
  args: {
    photo: {
      file: entry.file,
      gpsPosition: null,
      createDate: (entry.createDate as string) ?? null,
    },
    children: <p className="text-sm">The photo's form, once it's checked.</p>,
  },
} satisfies Meta<typeof AllPhotosGate>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo already in ALLPHOTOS.json, checked before its form shows. */
export const Default: Story = {};

/** No photo chosen yet, which shows the form straight away. */
export const NoPhoto: Story = { args: { photo: null } };
