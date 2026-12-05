import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SetChooser } from "#routes/photo-sets/-components/SetChooser";
import { StoryPhotoSetsData } from "#routes/photo-sets/-utils/StoryPhotoSetsData";

/** The list of Photo Sets, the first chosen. */
function Chooser() {
  return (
    <StoryPhotoSetsData>
      {({ sets }) => <SetChooser sets={sets} chosen={sets[0]} onChoose={fn()} />}
    </StoryPhotoSetsData>
  );
}

const meta = { component: Chooser } satisfies Meta<typeof Chooser>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every Photo Set, with the button for a new one. */
export const Default: Story = {};

/** No Photo Sets yet. */
export const Empty: Story = {
  render: () => <SetChooser sets={[]} chosen={undefined} onChoose={fn()} />,
};
