import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "#components/ui/table";

const rows = [
  ["DSCF4800.jpg", "Kyoto", "2024-04-10"],
  ["DSCF4901.jpg", "Osaka", "2024-04-12"],
];

const meta = { component: Table } satisfies Meta<typeof Table>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A table of photos with a caption and footer. */
export const Default: Story = {
  render: () => (
    <Table>
      <TableCaption>Photos waiting for Commit</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>File</TableHead>
          <TableHead>City</TableHead>
          <TableHead>Taken</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row[0]}>
            {row.map((cell) => (
              <TableCell key={cell}>{cell}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>2 photos</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};
