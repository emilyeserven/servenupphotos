import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LogoUpload } from "#components/appearance/LogoUpload";

/** A stand-in logo: white letters on nothing, as an inline SVG. */
const LOGO =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="96"><text x="0" y="70" font-size="64" font-family="serif" fill="white">Atelier</text></svg>',
  );

const meta = {
  component: LogoUpload,
  args: { logo: undefined, onChange: fn() },
} satisfies Meta<typeof LogoUpload>;

export default meta;

type Story = StoryObj<typeof meta>;

/** No logo yet: the homepage shows the site's name. */
export const Default: Story = {};

/** An uploaded logo, with the buttons to replace it or go back to the name. */
export const WithLogo: Story = { args: { logo: { url: LOGO, width: 320, height: 96 } } };
