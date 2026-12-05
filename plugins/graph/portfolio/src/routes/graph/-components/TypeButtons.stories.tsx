import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TypeButtons } from "#routes/graph/-components/TypeButtons";
import { useTypeFits } from "@servenup/graph-shared/src/components/TypeNudge";
import type { GraphType } from "@servenup/graph-shared/src/utils/graph-data";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

/** The type buttons, each marked with how well it fits the year axis. */
function Types({ type }: { type: GraphType }) {
  const fits = useTypeFits(storyGraph({ type }), storyGraphPhotos);
  return <TypeButtons type={type} onChange={fn()} fits={fits} />;
}

const meta = { component: Types, args: { type: "bar" } } satisfies Meta<typeof Types>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A bar graph chosen. */
export const Default: Story = {};
