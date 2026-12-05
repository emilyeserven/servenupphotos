import type { Meta, StoryObj } from "@storybook/react-vite";
import { CustomBody } from "#components/CustomBody";
import { PageSheet } from "#components/PageSheet";
import { storyLayout, storyParts } from "#utils/story-book";

const meta = {
  component: CustomBody,
  args: { parts: storyParts, look: storyLayout, print: false },
  decorators: [
    (Story) => (
      <div className="w-[32rem]">
        <PageSheet aspect={13 / 11}>
          <Story />
        </PageSheet>
      </div>
    ),
  ],
} satisfies Meta<typeof CustomBody>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A page in a layout made on the Layouts tab. */
export const Default: Story = {};

/** The same page as it's printed, with the layout's print offsets. */
export const Print: Story = { args: { print: true } };
