import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SourceSelect } from "#components/source-select";

/** Picking where the photos come from. */
function Source({ value }: { value: "pr" | "main" }) {
  return (
    <SourceSelect
      choices={[
        { value: "pr", label: "The photo data pull request" },
        { value: "main", label: "main" },
      ]}
      value={value}
      label="Read from"
      hint="Where the photo files are read from."
      onChange={fn()}
    />
  );
}

const meta = { component: Source, args: { value: "pr" } } satisfies Meta<typeof Source>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Reading the pull request. */
export const Default: Story = {};
