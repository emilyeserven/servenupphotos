import type { Meta, StoryObj } from "@storybook/react-vite";
import { UnselectedLink, UnselectedMark } from "#components/UnselectedMark";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

const meta = { component: UnselectedMark, args: { file: storyFile() } } satisfies Meta<
  typeof UnselectedMark
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing, for a photo that didn't lose in a compare group, as every photo in the /api fixtures. */
export const Default: Story = {};

/** The mark on a photo that didn't win its compare group. */
export const Unselected: Story = { render: () => <UnselectedLink /> };
