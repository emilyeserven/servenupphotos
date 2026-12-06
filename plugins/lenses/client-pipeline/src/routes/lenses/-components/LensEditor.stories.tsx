import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LensEditor } from "#routes/lenses/-components/LensEditor";

const meta = {
  component: LensEditor,
  args: {
    lens: {
      id: "helios-44-2",
      name: "Helios 44-2",
      description: "A Soviet 58mm with swirly bokeh.",
      focalLength: 58,
      aperture: 2,
      manualAperture: true,
    },
    photos: 14,
    onSaved: fn(),
  },
} satisfies Meta<typeof LensEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Editing a custom lens. */
export const Default: Story = {};

/** Adding a new lens. */
export const New: Story = { args: { lens: undefined, photos: 0 } };
