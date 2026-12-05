import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstagramCalendar } from "#components/InstagramCalendar";

const meta = {
  component: InstagramCalendar,
  parameters: { layout: "fullscreen", route: { path: "/instagram" } },
} satisfies Meta<typeof InstagramCalendar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Instagram calendar, with the photos scheduled on it. */
export const Default: Story = {};
