import type { Meta, StoryObj } from "@storybook/react-vite";
import { SiteSpotlight } from "#routes/site-spotlight/-components/SiteSpotlight";

const meta = { component: SiteSpotlight } satisfies Meta<typeof SiteSpotlight>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The album each spotlight zone shows. */
export const Default: Story = {};
