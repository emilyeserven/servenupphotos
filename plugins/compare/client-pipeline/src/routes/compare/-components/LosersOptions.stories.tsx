import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { useGroups } from "#hooks/use-groups";
import { LosersOptions } from "#routes/compare/-components/LosersOptions";

/** The options for two photos that didn't win. */
function Options() {
  const losers = useGroups().photos.slice(1, 3);
  return (
    <LosersOptions
      form={{ kind: "unselect", setAside: false, reason: "", keep: "small" }}
      onChange={fn()}
      losers={losers}
      winners={1}
      untitled={0}
      disabled={false}
    />
  );
}

const meta = { component: Options } satisfies Meta<typeof Options>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Unselecting the photos that didn't win. */
export const Default: Story = {};
