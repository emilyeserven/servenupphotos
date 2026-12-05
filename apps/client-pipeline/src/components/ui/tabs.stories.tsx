import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#components/ui/tabs";

const meta = { component: Tabs, args: { defaultValue: "photos" } } satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three tabs with the first open. */
export const Default: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabsList>
        <TabsTrigger value="photos">Photos</TabsTrigger>
        <TabsTrigger value="info">Info</TabsTrigger>
        <TabsTrigger value="layout">Layout</TabsTrigger>
      </TabsList>
      <TabsContent value="photos" className="text-sm">
        The album's photos.
      </TabsContent>
      <TabsContent value="info" className="text-sm">
        The album's name and description.
      </TabsContent>
      <TabsContent value="layout" className="text-sm">
        The album's rows.
      </TabsContent>
    </Tabs>
  ),
};
