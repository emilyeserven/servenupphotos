import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceholderList } from "#routes/captions/-components/PlaceholderList";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** The placeholders a template can use, once the combined lists are read. */
function Placeholders() {
  return (
    <StoryCombinedData>
      {(data) => <PlaceholderList data={data} template={{}} onInsert={fn()} />}
    </StoryCombinedData>
  );
}

const meta = { component: Placeholders } satisfies Meta<typeof Placeholders>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every placeholder, with a sample value. */
export const Default: Story = {};
