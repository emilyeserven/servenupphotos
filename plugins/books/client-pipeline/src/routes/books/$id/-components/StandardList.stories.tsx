import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  HideEverywhereField,
  StandardList,
  useStandardLayouts,
} from "#routes/books/$id/-components/StandardList";
import { type StoryBookParts, StoryBook } from "#routes/books/$id/-utils/story-book";

/** The standard layouts saved from any book. */
function Standard({ b }: { b: StoryBookParts }) {
  const standard = useStandardLayouts(b.data);
  return (
    <div className="flex flex-col gap-4">
      <StandardList book={b.book} file={standard.file} selected="" onSelect={fn()} onAdd={fn()} />
      <HideEverywhereField
        id="full"
        file={standard.file}
        updateFile={standard.update}
        saving={standard.saving}
        error={standard.error}
      />
    </div>
  );
}

/** The standard layouts, once the sample book is read. */
function List() {
  return <StoryBook>{(b) => <Standard b={b} />}</StoryBook>;
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The standard layouts, and the built-in ones hidden in every book. */
export const Default: Story = {};
