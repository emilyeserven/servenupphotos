import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrintPhotoTile } from "#routes/printing/-components/PrintPhotoTile";
import { StoryPrintPhoto } from "#utils/StoryPrintingData";

/** The first photo's tile, with its rating at the print size. */
function Tile({ chosen }: { chosen: boolean }) {
  return (
    <div className="w-40">
      <StoryPrintPhoto>
        {(photo) => <PrintPhotoTile photo={photo} chosen={chosen} />}
      </StoryPrintPhoto>
    </div>
  );
}

const meta = {
  component: Tile,
  args: { chosen: false },
  parameters: { route: { path: "/printing/" } },
} satisfies Meta<typeof Tile>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo to check. */
export const Default: Story = {};

/** The photo being checked. */
export const Chosen: Story = { args: { chosen: true } };
