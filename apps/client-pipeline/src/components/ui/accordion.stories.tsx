import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "#components/ui/accordion";

const meta = {
  component: Accordion,
  args: { type: "multiple", defaultValue: ["fonts"] },
} satisfies Meta<typeof Accordion>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three sections with the first open. */
export const Default: Story = {
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem value="fonts">
        <AccordionTrigger>Fonts</AccordionTrigger>
        <AccordionContent>The fonts of the headers and the body.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="corners">
        <AccordionTrigger>Corners</AccordionTrigger>
        <AccordionContent>How round the corners are.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="colors">
        <AccordionTrigger>Colors</AccordionTrigger>
        <AccordionContent>The background, text and accent colors.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};
