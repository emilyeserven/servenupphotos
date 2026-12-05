import type { Meta, StoryObj } from "@storybook/react-vite";
import { DateRules } from "#components/smart-album/date-rules";
import { useRuleParams } from "#components/smart-album/rule-params";

/** The date rules, kept in the story's URL. */
function Rules() {
  const rules = useRuleParams();
  return (
    <DateRules
      rules={rules}
      labels={[{ id: "japan-2026", name: "Japan", start: "2026-09-22", end: "2026-10-02" }]}
    />
  );
}

const meta = { component: Rules } satisfies Meta<typeof Rules>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Smart Album's date rules. */
export const Default: Story = {};
