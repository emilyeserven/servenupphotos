import { useMutation } from "@tanstack/react-query";
import { ImagePlusIcon, Trash2Icon } from "lucide-react";
import { useRef } from "react";
import { uploadLogoMutation } from "#queries/appearance";
import type { Logo } from "@servenup/appearance-shared/src/utils/appearance";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";

/** The uploaded logo on a dark backdrop, as it will sit over the homepage's photos. */
function LogoPicture({ logo }: { logo: Logo }) {
  return (
    <img
      src={logo.url}
      alt="The site's logo"
      width={logo.width}
      height={logo.height}
      className="h-16 w-auto max-w-full rounded-md bg-neutral-700 object-contain p-2"
    />
  );
}

/** What the upload button says: that it's uploading, or what a click will do. */
function uploadWords(uploading: boolean, hasLogo: boolean): string {
  if (uploading) return "Uploading…";
  return hasLogo ? "Replace logo" : "Upload a logo";
}

/** The hidden file picker and the button that opens it, with a spinner while a logo uploads. */
function UploadButton({
  uploading,
  hasLogo,
  onPick,
}: {
  uploading: boolean;
  hasLogo: boolean;
  /** Called with the picture picked. */
  onPick: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/png,image/webp,image/jpeg,image/gif,image/avif"
        hidden
        aria-label="Logo to upload"
        onChange={(event) => {
          [...(event.target.files ?? [])].slice(0, 1).forEach(onPick);
          event.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        disabled={uploading}
        onClick={() => input.current?.click()}
      >
        {uploading ? <Spinner /> : <ImagePlusIcon aria-hidden />}
        {uploadWords(uploading, hasLogo)}
      </Button>
    </>
  );
}

/**
 * The site's logo: a button that uploads one, put in R2 right away as it is and handed to
 * onChange for the look to point at, and, once there's one, the logo on a dark backdrop with a
 * button that takes it off again, so the homepage goes back to the site's name.
 */
export function LogoUpload({
  logo,
  onChange,
}: {
  logo: Logo | undefined;
  /** Called with the uploaded logo, or undefined when it's taken off. */
  onChange: (logo: Logo | undefined) => void;
}) {
  const upload = useMutation({ ...uploadLogoMutation, onSuccess: onChange });
  return (
    <section className="flex flex-col items-start gap-2">
      <SectionTitle>Logo</SectionTitle>
      <p className="text-muted-foreground text-xs">
        Shown on the homepage in place of the name, over the photos. A PNG with a see-through
        background in a light color reads best.
      </p>
      {logo && <LogoPicture logo={logo} />}
      <div className="flex flex-wrap gap-2">
        <UploadButton
          uploading={upload.isPending}
          hasLogo={logo !== undefined}
          onPick={(file) => upload.mutate(file)}
        />
        {logo && (
          <Button type="button" variant="outline" onClick={() => onChange(undefined)}>
            <Trash2Icon aria-hidden />
            Use the name instead
          </Button>
        )}
      </div>
      <ErrorNote error={upload.error} className="text-xs" />
    </section>
  );
}
