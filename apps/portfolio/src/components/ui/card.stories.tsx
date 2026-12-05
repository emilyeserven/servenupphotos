import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#components/ui/card";

const meta = { component: Card } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A card with every part. */
export const Default: Story = {
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Kyoto</CardTitle>
        <CardDescription>42 photos</CardDescription>
        <CardAction>
          <button type="button" className="text-sm underline">
            Open
          </button>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm">What the card holds.</CardContent>
      <CardFooter className="text-sm text-muted-foreground">April 2024</CardFooter>
    </Card>
  ),
};
