import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ParentOffer, PlaceFooter } from "#components/place-fields/place-footer";
import { usePlaces } from "#components/place-fields/use-places";
import { storyPlaces } from "#utils/story-data";

const child = storyPlaces.find((place) => place.parent) ?? storyPlaces[0]!;

/** The footer under a photo's one place, with the Places list read. */
function Footer({ offer }: { offer: boolean }) {
  const all = usePlaces();
  const rows = [{ relation: "", id: child.id }];
  if (offer) return <ParentOffer rows={rows} all={all} disabled={false} />;
  return <PlaceFooter rows={rows} all={all} disabled={false} onAddSecond={fn()} onSwap={fn()} />;
}

const meta = { component: Footer, args: { offer: false } } satisfies Meta<typeof Footer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The buttons to add or swap a second place. */
export const Default: Story = {};

/** The offer to add the place's parent. */
export const Parent: Story = { args: { offer: true } };
