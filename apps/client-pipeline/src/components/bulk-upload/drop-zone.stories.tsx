import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DropZone } from "#components/bulk-upload/drop-zone";

const meta = { component: DropZone, args: { onFiles: fn() } } satisfies Meta<typeof DropZone>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Where photos are dropped. */
export const Default: Story = {};

/** For one photo. */
export const Single: Story = { args: { single: true } };

/** While it can't take photos. */
export const Disabled: Story = { args: { disabled: true } };
