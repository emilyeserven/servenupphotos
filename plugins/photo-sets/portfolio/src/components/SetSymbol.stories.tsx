import type { Meta, StoryObj } from "@storybook/react-vite";
import { SetHelp, SetSymbol } from "#components/SetSymbol";

const meta = { component: SetSymbol } satisfies Meta<typeof SetSymbol>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Photo Set's marker in the map's key. */
export const KeyMarker: Story = {};

/** What a Photo Set is, behind the key row's (?). */
export const Help: Story = { render: () => <SetHelp /> };
