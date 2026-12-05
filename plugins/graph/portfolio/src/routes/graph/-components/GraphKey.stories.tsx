import type { Meta, StoryObj } from "@storybook/react-vite";
import { KeyRow, WithKey } from "#routes/graph/-components/GraphKey";

/** The row over a graph, with its key beside the y axis's name. */
function Keyed() {
  return (
    <WithKey
      items={[
        { label: "Spring", color: "#81b29a" },
        { label: "Summer", color: "#f2cc8f" },
        { label: "Autumn", color: "#e07a5f" },
        { label: "Winter", color: "#3d5a80" },
      ]}
    >
      <KeyRow start={<span className="text-sm">Photos</span>}>
        <div className="bg-muted h-48 rounded-md" />
      </KeyRow>
    </WithKey>
  );
}

const meta = { component: Keyed } satisfies Meta<typeof Keyed>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A graph's key of four seasons. */
export const Default: Story = {};
