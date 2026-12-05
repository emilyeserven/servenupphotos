import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoSearchBox } from "#components/photo-search-box";

const meta = { component: PhotoSearchBox } satisfies Meta<typeof PhotoSearchBox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The search box, empty. */
export const Default: Story = {};

/** The search box with `?q=kyoto` in the address. */
export const Searched: Story = { parameters: { route: { url: "/?q=kyoto" } } };
