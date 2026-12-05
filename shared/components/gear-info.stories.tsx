import type { Meta, StoryObj } from "@storybook/react-vite";
import { GearInfo } from "#components/gear-info";
import { photos } from "#utils/all-photos";

const camera = photos.find((photo) => photo.camera)?.camera ?? "X-T5";
const lens = photos.find((photo) => photo.lens)?.lens ?? "XF23mmF1.4 R";

const meta = { component: GearInfo, args: { kind: "camera", name: camera, photos } } satisfies Meta<
  typeof GearInfo
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What the photos say about a camera. */
export const Camera: Story = {};

/** What the photos say about a lens. */
export const Lens: Story = { args: { kind: "lens", name: lens } };
