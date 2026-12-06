import type { Meta, StoryObj } from "@storybook/react-vite";
import { RegionEditor } from "#routes/places/-components/RegionEditor";
import { StoryRegionList } from "#routes/places/-utils/StoryRegionList";

/** Editing the first city in the Places list. */
function CityEditor() {
  return (
    <StoryRegionList>
      {(list) => {
        const node = list.nodes.find((n) => n.kind === "city") ?? list.nodes[0];
        return node ? (
          <RegionEditor node={node} saved={list.localizations.get(node.key)} list={list} />
        ) : null;
      }}
    </StoryRegionList>
  );
}

const meta = { component: CityEditor } satisfies Meta<typeof CityEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Editing a city. */
export const Default: Story = {};
