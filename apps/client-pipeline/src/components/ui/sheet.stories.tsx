import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "#components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "#components/ui/sheet";

const meta = { component: Sheet, args: { defaultOpen: true } } satisfies Meta<typeof Sheet>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A panel sliding in from the side. */
export const Default: Story = {
  render: (args) => (
    <Sheet {...args}>
      <SheetTrigger asChild>
        <Button variant="outline">Open</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Photo details</SheetTitle>
          <SheetDescription>Everything saved about this photo.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Close</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};
