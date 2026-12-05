import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { usePreviewZoom } from "#components/face-pixelation/use-preview-zoom";
import { ZoomControls } from "#components/face-pixelation/zoom-controls";

/** The zoom buttons, over an empty preview. */
function Zoom() {
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const zoom = usePreviewZoom(viewport, canvas);
  return (
    <div className="flex flex-col gap-2">
      <ZoomControls zoom={zoom} />
      <div ref={viewport} className="bg-muted h-48 w-72 overflow-hidden rounded">
        <canvas ref={canvas} width={288} height={192} />
      </div>
    </div>
  );
}

const meta = { component: Zoom } satisfies Meta<typeof Zoom>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Zooming the preview. */
export const Default: Story = {};
