import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RenameForm } from "#components/rename-prompt";

const meta = {
  component: RenameForm,
  args: {
    id: "story-rename",
    suggested: "kyoto-lanterns",
    extension: ".jpg",
    submitLabel: "Rename",
    validate: (name) => (name ? undefined : "Give the file a name."),
    onRename: fn(),
  },
} satisfies Meta<typeof RenameForm>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Renaming a file before it's saved. */
export const Default: Story = {};
