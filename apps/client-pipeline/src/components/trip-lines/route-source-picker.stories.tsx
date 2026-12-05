import type { Meta, StoryObj } from "@storybook/react-vite";
import { RouteSourcePicker } from "#components/trip-lines/route-source-picker";

const meta = { component: RouteSourcePicker } satisfies Meta<typeof RouteSourcePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Where routes are looked up. */
export const Default: Story = {};
