import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NO_DETAILS, PhotoDetailsCard } from "#components/photo-details";

const meta = {
  component: PhotoDetailsCard,
  args: {
    value: { ...NO_DETAILS, title: "Lanterns at dusk", comment: "Taken from the bridge." },
    onChange: fn(),
    fallbackTitle: "DSCF1234",
    exifPlace: {
      city: "Kyoto",
      state: "Kyoto",
      country: "Japan",
      gpsPosition: "35.0116, 135.7681",
      createDate: "2025:04:02 18:31:00",
    },
    description: "The photo's title, caption and alt text.",
    disabled: false,
  },
} satisfies Meta<typeof PhotoDetailsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo with a title and a caption. */
export const Default: Story = {};

/** A photo with nothing filled in yet. */
export const Empty: Story = { args: { value: NO_DETAILS } };

/** While the photo saves. */
export const Disabled: Story = { args: { disabled: true } };
