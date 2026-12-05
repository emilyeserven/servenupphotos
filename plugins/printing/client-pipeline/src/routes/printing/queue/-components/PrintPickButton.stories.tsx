import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrintPickButton } from "#routes/printing/queue/-components/PrintPickButton";
import { StoryPrintPhoto } from "#utils/StoryPrintingData";

/** The pick button of the first photo. */
function Pick() {
  return <StoryPrintPhoto>{(photo) => <PrintPickButton photo={photo} />}</StoryPrintPhoto>;
}

const meta = { component: Pick } satisfies Meta<typeof Pick>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Marking a queued photo to print. */
export const Default: Story = {};
