import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyMapLinkButton } from "#components/CopyMapLinkButton";
import { boundsOf, placedPhotos } from "@servenup/portfolio/src/utils/map-photos";

const meta = {
  component: CopyMapLinkButton,
  args: { drawn: placedPhotos, view: boundsOf(placedPhotos) },
} satisfies Meta<typeof CopyMapLinkButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that copies a link to what the map shows. */
export const Default: Story = {};
