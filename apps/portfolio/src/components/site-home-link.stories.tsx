import type { Meta, StoryObj } from "@storybook/react-vite";
import { SiteHomeLink } from "#components/site-home-link";

const meta = { component: SiteHomeLink } satisfies Meta<typeof SiteHomeLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The link back to the site's home page. */
export const Default: Story = {};
