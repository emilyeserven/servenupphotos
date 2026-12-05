import type { Meta, StoryObj } from "@storybook/react-vite";
import { AllPhotosPanel } from "#components/in-flight-page/all-photos-panel";
import { useInFlight } from "#hooks/use-in-flight";

/**
 * The ALLPHOTOS.json panel for the pull request, once it's read, showing only its first three
 * photos: highlighting all of them keeps the page busy for a long while.
 */
function Panel() {
  const { data } = useInFlight();
  if (!data) return <AllPhotosPanel />;
  const all = data.allPhotos;
  return <AllPhotosPanel data={{ ...data, allPhotos: { ...all, data: all.data?.slice(0, 3) } }} />;
}

const meta = { component: Panel } satisfies Meta<typeof Panel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pull request's ALLPHOTOS.json. */
export const Default: Story = {};

/** Before the pull request is read. */
export const Waiting: Story = { render: () => <AllPhotosPanel /> };
