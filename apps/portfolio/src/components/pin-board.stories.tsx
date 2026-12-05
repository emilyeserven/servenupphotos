import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { type BoardLook, PinBoard } from "#components/pin-board";
import { DEFAULT_COLOR_DISPLAY } from "#utils/color-display";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const photos = storyPhotos.slice(0, 40);

/** A plain square board, standing in for the Color wheel's. */
const look: BoardLook = {
  pinSize: () => 40,
  keep: () => () => {},
  background: <span aria-hidden className="absolute inset-0 rounded-lg bg-muted" />,
  className: "relative aspect-square w-full max-w-xl",
  minimapClassName: "",
  wholeLabel: "Show the whole board",
  fadeTop: false,
};

const meta = {
  component: PinBoard<(typeof photos)[number]>,
  args: {
    photos,
    places: photos.map((_, i) => ({ x: ((i * 37) % 100) / 100, y: ((i * 61) % 100) / 100 })),
    look,
    display: DEFAULT_COLOR_DISPLAY,
    onOpen: fn(),
  },
} satisfies Meta<typeof PinBoard<(typeof photos)[number]>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photo pins spread over a board, grouped where they're close. */
export const Default: Story = {};
