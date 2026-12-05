import type { Meta, StoryObj } from "@storybook/react-vite";
import { SiteMenu } from "#components/site-menu";

const meta = { component: SiteMenu } satisfies Meta<typeof SiteMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The site menu's button, which opens every view. */
export const Default: Story = {};
