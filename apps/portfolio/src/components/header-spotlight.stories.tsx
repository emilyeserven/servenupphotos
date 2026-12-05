import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageHeaderSpotlight } from "#components/header-spotlight";

const meta = {
  component: PageHeaderSpotlight,
  parameters: { layout: "fullscreen", route: { url: "/grid" } },
} satisfies Meta<typeof PageHeaderSpotlight>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The spotlight photos behind a page's header. */
export const Default: Story = {};
