import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoLink, PhotoName, PhotoRow } from "#components/quality-check/photo-parts";
import { useStoryAutogroupPhotos } from "#utils/story-compare";

/** The first photo's row, with its link. */
function Row() {
  const entry = useStoryAutogroupPhotos()[0];
  if (!entry) return null;
  return (
    <PhotoRow entry={entry}>
      <PhotoLink entry={entry} label="Open the photo" />
    </PhotoRow>
  );
}

const meta = { component: Row } satisfies Meta<typeof Row>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's row in a check. */
export const Default: Story = {};

/** A photo's name and title. */
export const Name: Story = {
  render: () => <PhotoName name="DSCF1234.jpg" title="Lanterns at dusk" />,
};
