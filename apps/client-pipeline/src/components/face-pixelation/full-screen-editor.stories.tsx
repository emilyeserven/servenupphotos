import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FullScreenEditor } from "#components/face-pixelation/full-screen-editor";

const note = (text: string) => (
  <p className="text-muted-foreground rounded border border-dashed p-2 text-sm">{text}</p>
);

const meta = {
  component: FullScreenEditor,
  args: {
    open: true,
    onOpenChange: fn(),
    parts: {
      toolbar: note("Toolbar"),
      notes: note("Notes"),
      preview: note("Preview"),
      list: note("Areas"),
      actions: note("Actions"),
    },
  },
} satisfies Meta<typeof FullScreenEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The editor opened full screen, each part a placeholder. */
export const Default: Story = {};
