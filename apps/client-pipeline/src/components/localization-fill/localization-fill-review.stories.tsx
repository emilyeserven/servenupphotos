import type { Meta, StoryObj } from "@storybook/react-vite";
import { LocalizationFillReview } from "#components/localization-fill/localization-fill-review";

const meta = {
  component: LocalizationFillReview,
  args: {
    rows: [
      { id: "city-kyoto", type: "city", name: "Kyoto", detail: "Japan", photos: 42 },
      { id: "city-seoul", type: "city", name: "Seoul", detail: "South Korea", photos: 18 },
    ],
    answer: {
      fields: {
        "city-kyoto": { romanization: "Kyōto", pronunciation: "kyoːto", localScript: "京都" },
        "city-seoul": { romanization: "Seoul", pronunciation: "sʌul", localScript: "서울" },
      },
      unknown: [],
    },
  },
} satisfies Meta<typeof LocalizationFillReview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM's names for two cities, to check before saving. */
export const Default: Story = {};
