import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlacesPage } from "#routes/places/-components/PlacesPage";

const meta = {
  component: PlacesPage,
  parameters: { route: { path: "/places" } },
} satisfies Meta<typeof PlacesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Places page. */
export const Default: Story = {};
