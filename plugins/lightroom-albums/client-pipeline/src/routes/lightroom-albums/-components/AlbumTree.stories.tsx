import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumTree, FolderButtons } from "#routes/lightroom-albums/-components/AlbumTree";
import { useLightroomAlbumsStore } from "#stores/lightroom-albums";
import { seedLightroomAlbums } from "#utils/story-lightroom";

/** The sample tree's items, from the store. */
function Tree({ openAll }: { openAll: boolean }) {
  const items = useLightroomAlbumsStore((state) => state.file?.items ?? []);
  return (
    <div className="flex flex-col gap-2">
      <FolderButtons items={items} />
      <AlbumTree items={items} openAll={openAll} />
    </div>
  );
}

const meta = {
  component: Tree,
  args: { openAll: false },
  beforeEach: seedLightroomAlbums,
} satisfies Meta<typeof Tree>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The folders and their albums, with the buttons to open or close every folder. */
export const Default: Story = {};
