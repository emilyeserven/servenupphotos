import type { Meta, StoryObj } from "@storybook/react-vite";
import { RuleList } from "#components/smart-album/rule-list";

const meta = {
  component: RuleList,
  args: {
    rules: { label: "japan-2026", from: "2026-09-22", to: "2026-10-02" },
    labels: [{ id: "japan-2026", name: "Japan", start: "2026-09-22", end: "2026-10-02" }],
  },
} satisfies Meta<typeof RuleList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Smart Album's rules. */
export const Default: Story = {};
