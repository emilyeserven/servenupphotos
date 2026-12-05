import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TransitLikePicker } from "#components/trip-lines/transit-like-picker";

const meta = {
  component: TransitLikePicker,
  args: {
    hop: {
      mode: "transit",
      photos: [],
      start: { latitude: 34.9858, longitude: 135.7586 },
      end: { latitude: 34.9671, longitude: 135.7727 },
    },
    onLike: fn(),
  },
} satisfies Meta<typeof TransitLikePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Drawing a ride with no line like a car or a bus. */
export const Default: Story = {};
