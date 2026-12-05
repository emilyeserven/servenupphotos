import type { Meta, StoryObj } from "@storybook/react-vite";
import { DayPostBackdrop, DayPostMark, InstagramPosts } from "#components/InstagramPosts";
import { storyDayPost } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: InstagramPosts,
  args: {
    postsByDay: new Map([
      ["2026-11-28", [storyDayPost(0)]],
      ["2026-12-09", [storyDayPost(1)]],
    ]),
    today: "2026-12-05",
  },
} satisfies Meta<typeof InstagramPosts>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The posts made and coming up. */
export const Default: Story = {};

/** A day's mark and backdrop on the calendar. */
export const DayMarks: Story = {
  render: () => (
    <div className="relative size-32 border">
      <DayPostBackdrop posts={[storyDayPost(0)]} />
      <DayPostMark posts={[storyDayPost(0)]} />
    </div>
  ),
};
