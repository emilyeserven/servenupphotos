import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AreaSymbol,
  DriveSymbol,
  FerrySymbol,
  FlightSymbol,
  GroupSymbol,
  HopSymbol,
  MarkerTile,
  NoImageSymbol,
  PhotoSymbol,
  RideSymbol,
  WalkSymbol,
} from "#components/map-legend-symbols";

/** Every symbol the Map's legend draws, in a row, light or dark. */
function LegendSymbols({ dark }: { dark: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <MarkerTile>
        <PhotoSymbol />
      </MarkerTile>
      <MarkerTile>
        <GroupSymbol />
      </MarkerTile>
      <MarkerTile>
        <NoImageSymbol />
      </MarkerTile>
      <WalkSymbol dark={dark} />
      <RideSymbol colors={["#e60012", "#0079c2"]} dark={dark} />
      <HopSymbol dark={dark} />
      <DriveSymbol dark={dark} />
      <FerrySymbol dark={dark} />
      <FlightSymbol dark={dark} />
      <AreaSymbol dark={dark} />
    </div>
  );
}

const meta = { component: LegendSymbols, args: { dark: false } } satisfies Meta<
  typeof LegendSymbols
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The symbols on a light map. */
export const Light: Story = {};

/** The symbols on a dark map. */
export const Dark: Story = {
  args: { dark: true },
  decorators: [
    (Story) => (
      <div className="bg-slate-900 p-4">
        <Story />
      </div>
    ),
  ],
};
