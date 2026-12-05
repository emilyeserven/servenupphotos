import type { Meta, StoryObj } from "@storybook/react-vite";
import { Link, useParams } from "@tanstack/react-router";
import { StoryFrame } from "#components/story-frame";

/** Shows the album id the story's route gives, with a link, to show the router works. */
function ParamReader() {
  const { id } = useParams({ strict: false });
  return (
    <p className="text-sm">
      Album: {id} · <Link to="/">Home</Link>
    </p>
  );
}

const meta = {
  component: StoryFrame,
  args: { route: { path: "/albums/$id", url: "/albums/japan" }, children: <ParamReader /> },
} satisfies Meta<typeof StoryFrame>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A story drawn on a route with a param, inside the frame every story gets. */
export const Default: Story = {};
