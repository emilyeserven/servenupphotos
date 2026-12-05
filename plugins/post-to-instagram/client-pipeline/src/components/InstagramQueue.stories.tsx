import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstagramQueue } from "#components/InstagramQueue";

const meta = { component: InstagramQueue } satisfies Meta<typeof InstagramQueue>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The queued posts, soonest first, with the ones already posted. */
export const Default: Story = {};
