import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceRow } from "#components/place-fields/place-row";
import { usePlaces } from "#components/place-fields/use-places";
import { usePlaceScope } from "#components/place-scope";
import { storyPlaces } from "#utils/story-data";

/** A photo's first place, with the Places list read. */
function Row() {
  const all = usePlaces();
  const row = { relation: "", id: storyPlaces[0]!.id };
  const scope = usePlaceScope({
    city: "New York City",
    country: "United States of America",
    rows: [row],
    ...all,
  });
  return (
    <PlaceRow
      index={0}
      row={row}
      all={all}
      disabled={false}
      onChange={fn()}
      country="United States of America"
      joined={undefined}
      menu={scope.menuFor(0, row.id)}
    />
  );
}

const meta = { component: Row } satisfies Meta<typeof Row>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One place row. */
export const Default: Story = {};
