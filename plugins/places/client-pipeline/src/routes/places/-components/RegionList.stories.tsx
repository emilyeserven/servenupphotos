import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RegionList } from "#routes/places/-components/RegionList";
import { StoryRegionList } from "#routes/places/-utils/StoryRegionList";

/** The Places list with nothing chosen. */
function List() {
  return (
    <StoryRegionList>
      {(list) => <RegionList list={list} selected="" onSelect={fn()} onNew={fn()} />}
    </StoryRegionList>
  );
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every country, city and place. */
export const Default: Story = {};
