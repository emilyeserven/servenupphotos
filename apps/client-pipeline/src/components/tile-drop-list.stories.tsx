import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TileDropList } from "#components/tile-drop-list";

/** A list of colored tiles to drop photos into. */
function Tiles({ count }: { count: number }) {
  return (
    <TileDropList
      items={Array.from({ length: count }, (_, i) => i)}
      keyOf={(item) => item}
      tile={(item, place) => (
        <div className="bg-muted grid aspect-square w-24 place-items-center rounded text-sm">
          {place}. Photo {item + 1}
        </div>
      )}
      onMove={fn()}
      dragType="story/photo"
      onAdd={fn()}
      empty={<span className="text-muted-foreground text-sm">Drop a photo here.</span>}
    />
  );
}

const meta = { component: Tiles, args: { count: 4 } } satisfies Meta<typeof Tiles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Four tiles. */
export const Default: Story = {};

/** No tiles yet. */
export const Empty: Story = { args: { count: 0 } };
