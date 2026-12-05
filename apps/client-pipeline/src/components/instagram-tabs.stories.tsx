import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScheduleTabs } from "#components/instagram-tabs";

const meta = {
  parameters: { route: { path: "/instagram" } },
  component: ScheduleTabs,
  args: {
    calendar: <p className="text-sm">The calendar.</p>,
    feed: <p className="text-sm">The feed.</p>,
  },
} satisfies Meta<typeof ScheduleTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Calendar and Feed tabs. */
export const Default: Story = {};
