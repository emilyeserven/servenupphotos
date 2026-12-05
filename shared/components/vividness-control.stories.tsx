import type { Meta, StoryObj } from "@storybook/react-vite";
import { VividnessControl, VividnessSlider } from "#components/vividness-control";

const meta = {
  component: VividnessControl,
  args: { vivid: 40, measure: "average" },
} satisfies Meta<typeof VividnessControl>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The slider with its Average and Peak choice. */
export const Default: Story = {};

/** Measuring by each photo's most vivid color, as the Color page does. */
export const Peak: Story = { args: { measure: "peak", defaultMeasure: "peak" } };

/** The slider on its own. */
export const Slider: Story = { render: () => <VividnessSlider vivid={60} /> };
