import type { Meta, StoryObj } from "@storybook/react-vite";
import { UnselectedMark } from "#components/UnselectedMark";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

const file = storyFile();

const meta = {
  component: UnselectedMark,
  args: {
    file: {
      ...file,
      data: { ...(file.data as object), unselected: { group: "Lanterns", winner: "DSCF1235.jpg" } },
    },
    children: <span className="text-sm">DSCF1234.jpg</span>,
  },
} satisfies Meta<typeof UnselectedMark>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The mark on a photo that didn't win its compare group. */
export const Default: Story = {};
