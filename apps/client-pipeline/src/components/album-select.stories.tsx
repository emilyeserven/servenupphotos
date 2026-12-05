import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AlbumSelect } from "#components/album-select";
import { albums } from "@servenup/shared/utils/groups";

const meta = {
  component: AlbumSelect,
  args: { albums, value: undefined, onChange: fn() },
} satisfies Meta<typeof AlbumSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

/** No album picked. */
export const Default: Story = {};

/** The first album picked. */
export const Picked: Story = { args: { value: albums[0]?.id } };
