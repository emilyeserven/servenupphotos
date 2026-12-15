import type { Meta, StoryObj } from "@storybook/react-vite";
import { TemplatePreview } from "#routes/captions/-components/TemplatePreview";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** A template's captions for sample photos, once the combined lists are read. */
function Preview() {
  return (
    <StoryCombinedData>
      {(data) => (
        <TemplatePreview
          template={{
            id: "instagram",
            name: "Instagram",
            platform: "instagram",
            template: "{title}\n\n{place1}, {city}",
          }}
          data={data}
        />
      )}
    </StoryCombinedData>
  );
}

const meta = { component: Preview } satisfies Meta<typeof Preview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The captions a template makes. */
export const Default: Story = {};
