import type { Meta, StoryObj } from "@storybook/react-vite";
import { HomepageTitle } from "#components/homepage-title";

/** A stand-in logo: white letters on nothing, as an inline SVG. */
const LOGO =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="96"><text x="0" y="70" font-size="64" font-family="serif" fill="white">Atelier</text></svg>',
  );

const meta = {
  component: HomepageTitle,
  args: { name: "Serven Up Photos" },
  parameters: { backgrounds: { value: "dark" } },
  decorators: [
    (Story) => (
      <div className="bg-slate-700 p-6 text-white">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HomepageTitle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The site's name in big letters. */
export const Default: Story = {};

/** A logo in the name's place. */
export const Logo: Story = { args: { logo: { url: LOGO, width: 320, height: 96 } } };
