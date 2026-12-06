import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumPickersSync } from "#components/album-pickers-sync";

const meta = { component: AlbumPickersSync } satisfies Meta<typeof AlbumPickersSync>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Keeps the albums plugins pick the photos of in step; it draws nothing. */
export const Default: Story = {};
