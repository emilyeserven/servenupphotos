import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PullRequestCard } from "#components/in-flight-page/pull-request-card";
import { useInFlight } from "#hooks/use-in-flight";

/** The pull request's card, from the /api fixtures. */
function Card({ showAllPhotos }: { showAllPhotos: boolean }) {
  const inFlight = useInFlight();
  return (
    <PullRequestCard
      inFlight={inFlight}
      shown={inFlight.data}
      showAllPhotos={showAllPhotos}
      onRefresh={fn()}
    />
  );
}

const meta = {
  component: Card,
  parameters: { route: { path: "/in-flight" } },
  args: { showAllPhotos: false },
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photo data pull request. */
export const Default: Story = {};

/** With the ALLPHOTOS.json panel. */
export const AllPhotos: Story = { args: { showAllPhotos: true } };
