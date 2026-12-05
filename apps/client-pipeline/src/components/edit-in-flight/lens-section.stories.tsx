import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LensSection } from "#components/edit-in-flight/lens-section";

const meta = {
  component: LensSection,
  args: {
    value: { customLens: null, manualAperture: false },
    onChange: fn(),
    lenses: [
      {
        id: "helios-44-2",
        name: "Helios 44-2",
        description: "",
        focalLength: 58,
        aperture: 2,
        manualAperture: true,
      },
    ],
    defaultOpen: true,
    disabled: false,
  },
} satisfies Meta<typeof LensSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing a custom lens. */
export const Default: Story = {};
