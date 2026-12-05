import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SavePresetForm } from "#routes/graph/-components/SavePresetForm";
import { useSavedGraphs } from "#routes/graph/-utils/saved-graphs";
import { storyGraph } from "@servenup/graph-shared/src/utils/story-graph";

/** The form that saves the graph as a preset in this browser. */
function Form() {
  return <SavePresetForm saved={useSavedGraphs()} config={storyGraph()} onSaved={fn()} />;
}

const meta = { component: Form } satisfies Meta<typeof Form>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Naming the graph to save it. */
export const Default: Story = {};
