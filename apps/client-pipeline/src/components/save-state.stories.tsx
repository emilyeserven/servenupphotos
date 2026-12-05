import type { Meta, StoryObj } from "@storybook/react-vite";
import { SaveState } from "#components/save-state";

const meta = { component: SaveState, args: { saving: true, error: null } } satisfies Meta<
  typeof SaveState
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** While it saves. */
export const Saving: Story = {};

/** A save that failed. */
export const Failed: Story = { args: { saving: false, error: new Error("GitHub said no.") } };
