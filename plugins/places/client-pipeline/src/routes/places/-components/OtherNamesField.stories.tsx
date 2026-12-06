import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlacesPage } from "#routes/places/-components/PlacesPage";

// OtherNamesField needs the whole places list, so its story is the Places page that draws it in
// the region editor.
const meta = {
  component: PlacesPage,
  parameters: { route: { path: "/places" } },
} satisfies Meta<typeof PlacesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Places page, whose region editor has the other names field. */
export const Default: Story = {};
