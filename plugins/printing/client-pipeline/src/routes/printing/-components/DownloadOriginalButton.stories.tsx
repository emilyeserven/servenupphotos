import type { Meta, StoryObj } from "@storybook/react-vite";
import { DownloadOriginalButton } from "#routes/printing/-components/DownloadOriginalButton";
import { StoryPrintPhoto } from "#utils/StoryPrintingData";

/** The download button for the first photo's original. */
function Download() {
  return <StoryPrintPhoto>{(photo) => <DownloadOriginalButton photo={photo} />}</StoryPrintPhoto>;
}

const meta = { component: Download } satisfies Meta<typeof Download>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Downloading a photo's original to print. */
export const Default: Story = {};
