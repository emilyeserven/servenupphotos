import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "#components/ui/button";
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

/** A pipeline card with a title, an action, content and a footer. */
export const Default: Story = {
  render: () => (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Photo data pull request</CardTitle>
        <CardDescription>3 changes waiting for Commit</CardDescription>
        <CardAction>
          <Button size="sm" variant="outline">
            Open
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm">Commit saves every waiting file in one commit.</CardContent>
      <CardFooter>
        <Button>Commit</Button>
      </CardFooter>
    </Card>
  ),
};
