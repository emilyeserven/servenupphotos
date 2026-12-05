import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstagramTokenHelp } from "#components/InstagramTokenHelp";

const meta = { component: InstagramTokenHelp } satisfies Meta<typeof InstagramTokenHelp>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Where the Instagram token comes from. */
export const Default: Story = {};
