import type { Meta, StoryObj } from "@storybook/react-vite";
import { SiteSpotlightCard } from "#components/dashboard/site-spotlight-card";

const meta = { component: SiteSpotlightCard } satisfies Meta<typeof SiteSpotlightCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Dashboard's site spotlight card. */
export const Default: Story = {};
