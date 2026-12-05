import type { Meta, StoryObj } from "@storybook/react-vite";
import { CameraFilterBar } from "#components/camera-filters";
import { photos } from "#utils/all-photos";

const meta = { component: CameraFilterBar, args: { photos } } satisfies Meta<
  typeof CameraFilterBar
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The filter row with its Show filters button. */
export const Default: Story = {};

/** The filters always shown, as the Graph page's Filters tab shows them. */
export const Bare: Story = { args: { bare: true, searchable: true } };
