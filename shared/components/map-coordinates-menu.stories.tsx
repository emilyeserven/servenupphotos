import type { Meta, StoryObj } from "@storybook/react-vite";
import { type CopyCoordinates, CoordinatesMenu } from "#components/map-coordinates-menu";

/** Copying that always works. */
const copied: CopyCoordinates = async () => true;

const meta = {
  component: CoordinatesMenu,
  args: { copy: copied },
} satisfies Meta<typeof CoordinatesMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The map's coordinates menu, with copying that always works. */
export const Default: Story = {};

/** Copying that fails, as it does over plain HTTP. */
export const CopyFails: Story = { args: { copy: async () => false } };
