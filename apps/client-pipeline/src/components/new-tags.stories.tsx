import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NewTags } from "#components/new-tags";

const meta = {
  component: NewTags,
  args: {
    names: ["lanterns", "night market"],
    definitions: {
      lanterns: { definition: "Paper lanterns lit up." },
      "night market": { definition: "A market after dark." },
    },
    existing: new Set(["canal"]),
    onCreated: fn(),
    disabled: false,
  },
} satisfies Meta<typeof NewTags>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two pasted tags that don't exist yet, to make. */
export const Default: Story = {};
