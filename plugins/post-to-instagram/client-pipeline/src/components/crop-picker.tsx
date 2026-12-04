import type { InstagramCrop } from "#queries/queue";
import { cropPreview, cutSide, ratioOptions } from "#utils/queue";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";

interface CropPickerProps {
  /** The photo to crop: its Medium version and its size in pixels. */
  src: string;
  width: number;
  height: number;
  crop: InstagramCrop;
  onChange: (crop: InstagramCrop) => void;
}

/**
 * Picks how a photo is cut for Instagram: a shape it takes and where the crop sits, with a
 * preview of the photo cut that way, as the backend will cut its original.
 */
export function CropPicker({ src, width, height, crop, onChange }: CropPickerProps) {
  const preview = cropPreview(crop, width, height);
  const side = cutSide(crop, width, height);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Crop shape">
        {ratioOptions.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={crop.ratio === option.value ? "default" : "outline"}
            aria-pressed={crop.ratio === option.value}
            onClick={() => onChange({ ...crop, ratio: option.value })}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <div
        className="bg-muted mx-auto w-full max-w-sm overflow-hidden rounded-md"
        style={{ aspectRatio: preview.aspectRatio }}
      >
        <img
          src={src}
          alt="The photo as it will be cropped for Instagram"
          className="size-full object-cover"
          style={{ objectPosition: preview.objectPosition }}
        />
      </div>
      {side ? (
        <label className="text-muted-foreground flex items-center gap-2 text-sm">
          {side === "height" ? "Top" : "Left"}
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(crop.position * 100)}
            onChange={(event) => onChange({ ...crop, position: Number(event.target.value) / 100 })}
            className="flex-1"
            aria-label="Where the crop sits"
          />
          {side === "height" ? "Bottom" : "Right"}
        </label>
      ) : (
        <p className="text-muted-foreground text-sm">
          Instagram takes this photo&apos;s shape, so it isn&apos;t cut.
        </p>
      )}
    </div>
  );
}
