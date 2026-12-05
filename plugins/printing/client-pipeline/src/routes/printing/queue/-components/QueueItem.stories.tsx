import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueueItem } from "#routes/printing/queue/-components/QueueItem";
import { StoryPrintPhoto } from "#utils/StoryPrintingData";

/** The first photo in the queue. */
function Item() {
  return <StoryPrintPhoto>{(photo) => <QueueItem photo={photo} />}</StoryPrintPhoto>;
}

const meta = { component: Item } satisfies Meta<typeof Item>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A queued photo, with its rating and pick button. */
export const Default: Story = {};
