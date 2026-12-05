import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrintCheckCard } from "#routes/printing/-components/PrintCheckCard";
import { StoryPrintPhoto } from "#utils/StoryPrintingData";

/** The check of the first photo. */
function Check() {
  return <StoryPrintPhoto>{(photo) => <PrintCheckCard photo={photo} />}</StoryPrintPhoto>;
}

const meta = { component: Check } satisfies Meta<typeof Check>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How clear a photo prints at the size, with the paper drawn. */
export const Default: Story = {};
