import type { Meta, StoryObj } from "@storybook/react-vite";
import { GeneratedBody } from "#components/GeneratedBody";
import { PageSheet } from "#components/PageSheet";
import { storyGeneratedPage } from "#utils/story-book";

const meta = {
  component: GeneratedBody,
  args: {
    page: storyGeneratedPage,
    placesIndexFor: () => [
      {
        key: "country:Japan",
        level: "country",
        name: "Japan",
        children: [
          { key: "city:Kyoto", level: "city", name: "Kyoto", children: [] },
          { key: "city:Osaka", level: "city", name: "Osaka", children: [] },
        ],
      },
      {
        key: "country:South Korea",
        level: "country",
        name: "South Korea",
        children: [{ key: "city:Busan", level: "city", name: "Busan", children: [] }],
      },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-[32rem]">
        <PageSheet aspect={13 / 11}>
          <Story />
        </PageSheet>
      </div>
    ),
  ],
} satisfies Meta<typeof GeneratedBody>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The book's Places Index, made from the places in it. */
export const PlacesIndex: Story = {};
