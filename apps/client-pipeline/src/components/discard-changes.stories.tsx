import type { Meta, StoryObj } from "@storybook/react-vite";
import { DiscardButton } from "#components/discard-changes";

const meta = { component: DiscardButton, args: { localEdits: 2, savedFiles: 3 } } satisfies Meta<
  typeof DiscardButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that throws away two local edits and three saved files. */
export const Default: Story = {};
