import type { Meta, StoryObj } from "@storybook/react-vite";
import { PickerSection, peekClass } from "#components/picker-section";

const meta = {
  component: PickerSection,
  args: {
    title: "Recent photos",
    description: "Photos taken this month.",
    count: 6,
    defaultOpen: true,
    children: (collapsed) => (
      <div className="grid grid-cols-6 gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className={`bg-muted aspect-square rounded ${peekClass(collapsed, i) ?? ""}`}
          />
        ))}
      </div>
    ),
  },
} satisfies Meta<typeof PickerSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An open section. */
export const Default: Story = {};

/** A closed section, peeking at its first photos. */
export const Collapsed: Story = { args: { defaultOpen: false } };
