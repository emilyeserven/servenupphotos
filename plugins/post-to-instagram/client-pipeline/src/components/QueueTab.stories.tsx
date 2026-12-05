import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueueTabPanel, QueueTabTrigger } from "#components/QueueTab";
import { Tabs, TabsList } from "@servenup/client-pipeline/src/components/ui/tabs";

/** The Queue tab's button and panel, in the Instagram page's tabs with it chosen. */
function QueueTab() {
  return (
    <Tabs defaultValue="queue">
      <TabsList>
        <QueueTabTrigger />
      </TabsList>
      <QueueTabPanel />
    </Tabs>
  );
}

const meta = { component: QueueTab } satisfies Meta<typeof QueueTab>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Queue tab, open. */
export const Default: Story = {};
