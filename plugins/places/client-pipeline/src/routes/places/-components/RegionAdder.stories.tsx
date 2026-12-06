import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { type AddedRegionKind, RegionAdder } from "#routes/places/-components/RegionAdder";
import { StoryRegionList } from "#routes/places/-utils/StoryRegionList";

/** Adding a country, state or city to the Places list. */
function Adder({ kind }: { kind: AddedRegionKind }) {
  return (
    <StoryRegionList>
      {(list) => <RegionAdder kind={kind} folder="places" list={list} onAdded={fn()} />}
    </StoryRegionList>
  );
}

const meta = { component: Adder, args: { kind: "city" } } satisfies Meta<typeof Adder>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Adding a city. */
export const City: Story = {};

/** Adding a country. */
export const Country: Story = { args: { kind: "country" } };
