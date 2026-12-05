import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PromptCard } from "#routes/books/import/-components/PromptCard";
import { storySavedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: PromptCard,
  args: {
    source: "pdf",
    onSource: fn(),
    dates: { from: "2026-01-01", to: "2026-12-31" },
    onDates: fn(),
    catalog: storySavedPhotos.map((photo) => ({
      path: photo.path,
      data: photo.file.data as Record<string, unknown>,
    })),
  },
} satisfies Meta<typeof PromptCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The prompt for a book's PDF, with the photos taken this year. */
export const Pdf: Story = {};

/** For photos of its pages. */
export const Images: Story = { args: { source: "images" } };
