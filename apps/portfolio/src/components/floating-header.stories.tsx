import type { Meta, StoryObj } from "@storybook/react-vite";
import { MapPin } from "lucide-react";
import { FloatingHeader } from "#components/floating-header";

const meta = {
  component: FloatingHeader,
  args: {
    icon: MapPin,
    title: "Map",
    count: 412,
    children: <span className="text-sm">Controls</span>,
  },
} satisfies Meta<typeof FloatingHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Map's floating title with its photo count and controls. */
export const Default: Story = {};
