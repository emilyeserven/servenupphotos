import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaceAreaEditor } from "#routes/places/-components/PlaceAreaEditor";

const meta = {
  component: PlaceAreaEditor,
  args: { id: "central-park", name: "Central Park" },
} satisfies Meta<typeof PlaceAreaEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A place's drawn area. */
export const Default: Story = {};
