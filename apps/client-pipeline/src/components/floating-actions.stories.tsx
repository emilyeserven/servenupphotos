import type { Meta, StoryObj } from "@storybook/react-vite";
import { FloatingAction, FloatingActionsSlot } from "#components/floating-actions";
import { Button } from "#components/ui/button";

/** The floating actions' corner with one action put in it. */
function FloatingActions() {
  return (
    <>
      <FloatingActionsSlot />
      <FloatingAction>
        <Button>Save</Button>
      </FloatingAction>
    </>
  );
}

const meta = { component: FloatingActions } satisfies Meta<typeof FloatingActions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Save button floating at the bottom of the page. */
export const Default: Story = {};
