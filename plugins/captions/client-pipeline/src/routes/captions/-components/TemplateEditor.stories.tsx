import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TemplateEditor } from "#routes/captions/-components/TemplateEditor";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** Editing a caption template, once the combined lists are read. */
function Editor({ isNew }: { isNew: boolean }) {
  const template = {
    id: "instagram",
    name: "Instagram",
    platform: "instagram",
    template: "{title}\n\n{place1}, {city}",
  };
  return (
    <StoryCombinedData>
      {(data) => (
        <TemplateEditor template={isNew ? undefined : template} data={data} onSaved={fn()} />
      )}
    </StoryCombinedData>
  );
}

const meta = { component: Editor, args: { isNew: false } } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Editing a template. */
export const Default: Story = {};

/** A new template. */
export const New: Story = { args: { isNew: true } };
