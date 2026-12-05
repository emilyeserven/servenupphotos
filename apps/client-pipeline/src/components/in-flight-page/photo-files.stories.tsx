import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoFiles } from "#components/in-flight-page/photo-files";
import { useInFlight } from "#hooks/use-in-flight";

/** The pull request's photo files, once it's read. */
function Files({ rebuilding }: { rebuilding: boolean }) {
  const { data } = useInFlight();
  return <PhotoFiles shown={data} rebuilding={rebuilding} baseBranch="main" onRemoved={fn()} />;
}

const meta = {
  component: Files,
  parameters: { route: { path: "/in-flight" } },
  args: { rebuilding: false },
} satisfies Meta<typeof Files>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every photo file in the pull request. */
export const Default: Story = {};
