import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { photoTitles } from "#components/MostLiked";
import { viewerLikes } from "#queries/likes";
import { ViewerImporter } from "#routes/likes/-components/Importer";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** The importer for a new person, or for the first saved one. */
function Importer({ existing }: { existing: boolean }) {
  return (
    <StoryCombinedData>
      {(data) => {
        const viewers = viewerLikes(data);
        return (
          <ViewerImporter
            viewer={existing ? viewers[0] : undefined}
            viewers={viewers}
            titles={photoTitles(data)}
            onSaved={fn()}
          />
        );
      }}
    </StoryCombinedData>
  );
}

const meta = { component: Importer, args: { existing: false } } satisfies Meta<typeof Importer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Importing a new person's Like list. */
export const NewPerson: Story = {};

/** Importing a saved person's list again. */
export const Existing: Story = { args: { existing: true } };
