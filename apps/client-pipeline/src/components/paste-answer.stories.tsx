import type { Meta, StoryObj } from "@storybook/react-vite";
import { PasteAnswer, UnknownPhotos } from "#components/paste-answer";
import { usePastedAnswer } from "#hooks/use-pasted-answer";

/** A box to paste an AI's answer into, read as JSON. */
function PasteBox({ label }: { label: string }) {
  const pasted = usePastedAnswer((typed) => JSON.parse(typed) as unknown);
  return <PasteAnswer pasted={pasted} label={label} placeholder="Paste the answer here" />;
}

const meta = { component: PasteBox, args: { label: "Review the changes" } } satisfies Meta<
  typeof PasteBox
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The empty paste box. */
export const Default: Story = {};

/** The note about photos in the answer that aren't known. */
export const Unknown: Story = {
  render: () => (
    <UnknownPhotos names={["DSCF9999.jpg"]} others={[{ name: "DSCF4800.jpg" }]} noun="photos" />
  ),
};
