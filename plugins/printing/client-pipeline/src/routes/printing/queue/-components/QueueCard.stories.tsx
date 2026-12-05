import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueueCard } from "#routes/printing/queue/-components/QueueCard";
import { StoryPrintingData } from "#utils/StoryPrintingData";

/** The first album as the print queue, with six of its photos. */
function Queue() {
  return (
    <StoryPrintingData>
      {({ photos, album }) =>
        album ? <QueueCard album={album} photos={photos.slice(0, 6)} /> : null
      }
    </StoryPrintingData>
  );
}

const meta = { component: Queue } satisfies Meta<typeof Queue>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The queued photos, each rated at the print size. */
export const Default: Story = {};
