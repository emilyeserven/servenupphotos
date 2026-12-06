import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TripStrips } from "#components/TripStrips";

const meta = { component: TripStrips, args: { onOpen: fn() } } satisfies Meta<typeof TripStrips>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Albums page's Trips section, from the committed Trip pages. */
export const Default: Story = {};
