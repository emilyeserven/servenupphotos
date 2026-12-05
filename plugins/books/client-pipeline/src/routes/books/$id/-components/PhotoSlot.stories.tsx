import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoSlot } from "#routes/books/$id/-components/PhotoSlot";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The first place on the sample book's first page. */
function Slot({ empty }: { empty: boolean }) {
  return (
    <div className="w-80 bg-black p-4">
      <StoryBook>
        {(b) => {
          const slot = b.book.pages[0]!.slots[0]!;
          return (
            <PhotoSlot
              slot={empty ? { ...slot, photo: "" } : slot}
              place={{ page: 0, slot: 0 }}
              print={{ page: b.book.pages[0]!.id, inches: 6 }}
              shape="landscape"
              alsoOn={[]}
              photo={empty || !slot.photo ? undefined : b.look.photos.get(slot.photo)}
              onDrop={fn()}
              onRemove={fn()}
            />
          );
        }}
      </StoryBook>
    </div>
  );
}

const meta = { component: Slot, args: { empty: false } } satisfies Meta<typeof Slot>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A place with its photo. */
export const Default: Story = {};

/** An empty place, to drop a photo on. */
export const Empty: Story = { args: { empty: true } };
