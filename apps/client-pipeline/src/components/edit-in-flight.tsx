import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { CameraOverridesCard } from "@/components/edit-in-flight/camera-overrides-card";
import { DeletePhotoCard } from "@/components/edit-in-flight/delete-photo-card";
import { overridesApplied } from "@/components/edit-in-flight/lens-edit";
import { LensSection } from "@/components/edit-in-flight/lens-section";
import { useLocationPrompt } from "@/components/edit-in-flight/location-prompt";
import { MissingImageEditor } from "@/components/edit-in-flight/missing-image-card";
import {
  type Editable,
  type EditTarget,
  fileName,
  findEditable,
  fromBase,
  inPullRequest,
  isMissingImage,
  isPublished,
  photoFile,
} from "@/components/edit-in-flight/photo-json";
import { PhotoSections } from "@/components/edit-in-flight/photo-sections";
import { ReplaceImageCard } from "@/components/edit-in-flight/replace-image-card";
import { SaveActions, SaveStatus } from "@/components/edit-in-flight/save-actions";
import { TagPromptButton } from "@/components/edit-in-flight/tag-prompt-button";
import { UneditedOriginalCards } from "@/components/edit-in-flight/unedited-original-card";
import { type Edit, useEdit, useLensSettings, useSave } from "@/components/edit-in-flight/use-edit";
import { FacePixelationCard } from "@/components/face-pixelation/face-pixelation-card";
import { JsonCodeBlock } from "@/components/json-code-block";
import { LowerTierCard } from "@/components/lower-tier";
import { fileStem, PhotoDetailsCard, savedExifPlace } from "@/components/photo-details";
import { PhotoGroupsCard } from "@/components/photo-groups-card";
import { PhotoLocationCard } from "@/components/photo-location-card";
import { QueryResult, ReadingNote } from "@/components/query-result";
import { ReEditCard } from "@/components/re-edit-card";
import { PickedSimilarCard } from "@/components/related-photos/picked-similar-card";
import { SocialPostsCard } from "@/components/social-posts-card";
import { ThumbnailCrop } from "@/components/thumbnail-crop";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type InFlightFileRead,
  type InFlightRead,
  photosInFlightQuery,
  publishedPhotosQuery,
} from "@/queries/photos";
import { savedThumbnailCrop, thumbnailCropQuery } from "@/queries/versions";
import { useTabSubject } from "@/stores/tab-title";
import { type Crop } from "@/utils/crop";
import { hasLensChoice, lensChanged, savedLensChoice, withLensChoice } from "@/utils/custom-lens";
import { pixelatedVersionUrl } from "@/utils/face-json";
import { detailsSmallImage } from "@/utils/offline-thumbnails";
import { promptImageUrl } from "@/utils/tag-prompt";

/**
 * The Photo page for a photo in the photo data pull request, or already in the portfolio: its
 * Square Thumbnail crop, title, place name, comment, social media posts, re-edit and Lower Tier marks can be changed, its
 * image replaced, its custom lens chosen and camera overrides applied again, then saved by remaking the thumbnail in R2
 * when the crop moved and updating its JSON in the pull request. A photo already in the portfolio is
 * read from the base branch until its first save puts it in the pull request.
 */
export function EditInFlightPhoto({ path, from }: { path: string; from?: "gallery" }) {
  const inFlight = useQuery(photosInFlightQuery);
  return (
    <>
      <BackLink from={from} />
      <QueryResult query={inFlight} pendingLabel="Reading the pull request…">
        {(data) => <EditFound inFlight={data} path={path} />}
      </QueryResult>
    </>
  );
}

/**
 * The editor for the file at path, from the pull request when it's there, or else from the base
 * branch. Both render the editor in the same place with the same key, so it keeps what it showed
 * when a first save moves the photo into the pull request.
 */
function EditFound({ inFlight, path }: { inFlight: InFlightRead; path: string }) {
  const editable = useEditable(inFlight, path);
  if (editable === null) return <ReadingNote label="Reading the photo…" />;
  if (typeof editable === "string") return <Problem>{editable}</Problem>;
  if (isMissingImage(editable)) return <MissingImageEditor missing={editable} />;
  // Keyed by the photo's image rather than its file, which a new title can rename.
  return <EditWithSavedCrop key={editable.image.key} editable={editable} />;
}

/**
 * What to edit the file at path from, or why it can't be edited: the pull request's copy when the
 * pull request has it, or else the base branch's, which is null while it's being read. A photo
 * whose image R2 doesn't have comes back marked missing, so its image can be uploaded.
 */
function useEditable(inFlight: InFlightRead, path: string): EditTarget | string | null {
  const fromPullRequest = findEditable(inFlight, path);
  const onBase = typeof fromPullRequest === "string" && !inPullRequest(inFlight, path);
  const published = useQuery({ ...publishedPhotosQuery, enabled: onBase });
  return onBase ? fromBase(published, path) : fromPullRequest;
}

function BackLink({ from }: { from?: "gallery" }) {
  return (
    <Button variant="outline" size="sm" className="self-start" asChild>
      <Link to={from === "gallery" ? "/gallery" : "/in-flight"}>
        <ArrowLeftIcon />
        {from === "gallery" ? "Gallery" : "Photos in Flight"}
      </Link>
    </Button>
  );
}

function Problem({ children }: { children: string }) {
  return (
    <Card>
      <CardContent>
        <p className="text-muted-foreground">{children}</p>
      </CardContent>
    </Card>
  );
}

/**
 * Waits for the crop saved with the Square Thumbnail, which the editor starts from, or else the one
 * saved in the photo's JSON.
 */
function EditWithSavedCrop({ editable }: { editable: Editable }) {
  const saved = useQuery(thumbnailCropQuery(editable.image.key));
  return (
    <QueryResult query={saved} pendingLabel="Reading the Square Thumbnail's crop from R2…">
      {(crop) => (
        <EditSteps
          editable={editable}
          savedCrop={crop ?? savedThumbnailCrop(editable.data.images)}
        />
      )}
    </QueryResult>
  );
}

interface EditStepsProps {
  editable: Editable;
  /** The crop saved with the Square Thumbnail in R2; null when it was cut from the middle. */
  savedCrop: Crop | null;
}

function EditSteps({ editable, savedCrop }: EditStepsProps) {
  const edit = useEdit(editable, savedCrop);
  const save = useSave(editable, edit.onSaved);
  const pending = save.mutation.isPending;
  const fallbackTitle = fileStem(photoFile(editable.data) || fileName(editable.file.path));
  // The title as it's being typed, so the tab follows it; the file name until it has one.
  useTabSubject(edit.details.title.trim() || fallbackTitle);
  const imageUrl = promptImageUrl(edit.savedData.images, editable.image.url);
  const exif = savedExifPlace(edit.savedData);
  const locationPrompt = useLocationPrompt({
    imageUrl,
    details: edit.details,
    exif,
    onChange: edit.setDetails,
    disabled: pending,
  });

  return (
    <>
      <SaveActions edit={edit} save={save} />
      <SaveStatus file={editable.file} edit={edit} save={save} />
      <PhotoSections edit={edit}>
        {{
          details: (
            <>
              <PhotoDetailsCard
                value={edit.details}
                onChange={edit.setDetails}
                fallbackTitle={fallbackTitle}
                exifPlace={exif}
                description="All optional. Saving changes writes them over the ones in the JSON, and a new title renames a file that's new in the pull request."
                disabled={pending}
                imageUrl={detailsSmallImage(edit.savedData, editable.image.url)}
              />
              <ReEditCard value={edit.reEdit} onChange={edit.setReEdit} disabled={pending} />
              <LowerTierCard
                value={edit.lowerTier}
                onChange={edit.setLowerTier}
                disabled={pending}
              />
              <DeletePhotoCard
                path={editable.file.path}
                saved={edit.savedData}
                fallbackTitle={fallbackTitle}
                disabled={pending}
              />
            </>
          ),
          location: (
            <PhotoLocationCard
              value={edit.details}
              onChange={edit.setDetails}
              exifPlace={exif}
              description="All optional. Saving changes writes them over the ones in the JSON."
              disabled={pending}
              locationPrompt={locationPrompt}
            />
          ),
          groups: (
            <PhotoGroupsCard
              value={edit.groups}
              onChange={edit.setGroups}
              description="Saving changes writes them over the ones in the JSON."
              disabled={pending}
              tagPrompt={<TagPromptButton imageUrl={imageUrl} details={edit.details} exif={exif} />}
            />
          ),
          image: (
            <>
              <ThumbnailCrop
                photo={editable.image.url}
                shown={pixelatedVersionUrl(edit.savedData)}
                crop={edit.crop}
                onCropChange={edit.onCropChange}
                locked={pending}
                lockedNote="Saving the Square Thumbnail with this square…"
              />
              <FacePixelationCard editable={editable} edit={edit} save={save} disabled={pending} />
              <ReplaceImageCard
                editable={editable}
                saved={edit.savedData}
                savedCrop={edit.baseline}
                unsaved={edit.request !== null}
                disabled={pending}
              />
            </>
          ),
          original: (
            <UneditedOriginalCards
              editable={editable}
              saved={edit.savedData}
              unsaved={edit.request !== null}
              disabled={pending}
            />
          ),
          camera: <LensCards edit={edit} disabled={pending} />,
          sharing: (
            <>
              <SocialPostsCard
                value={edit.socialPosts}
                onChange={edit.setSocialPosts}
                path={editable.file.path}
                calendarDate={calendarDate(edit.savedData)}
                disabled={pending}
                photo={edit.next ?? edit.savedData}
              />
              <PickedSimilarCard
                saved={edit.savedData}
                value={edit.pickedSimilar}
                onChange={edit.setPickedSimilar}
                disabled={pending}
              />
            </>
          ),
          json: <JsonPreview file={editable.file} edit={edit} />,
        }}
      </PhotoSections>
    </>
  );
}

/** What the photo's camera overrides and lens change, with its custom lens and manual aperture. */
function LensCards({ edit, disabled }: { edit: Edit; disabled: boolean }) {
  const settings = useLensSettings();
  const { savedData, lensEdit, setLensEdit } = edit;
  return (
    <CameraOverridesCard
      photo={withLensChoice(savedData, lensEdit)}
      settings={settings}
      applied={overridesApplied(savedData, lensEdit)}
      forced={lensChanged(savedData, lensEdit)}
      onApply={(apply) => setLensEdit({ ...lensEdit, apply })}
      disabled={disabled}
    >
      <LensSection
        value={lensEdit}
        onChange={(choice) => setLensEdit({ ...lensEdit, ...choice })}
        lenses={settings.lenses}
        defaultOpen={hasLensChoice(savedLensChoice(savedData))}
        disabled={disabled}
      />
    </CameraOverridesCard>
  );
}

/** The day the Instagram calendar has the photo scheduled for, when it has one. */
function calendarDate(data: Record<string, unknown>): string | null {
  const date = data.socialMediaPublishDate;
  return typeof date === "string" && date ? date : null;
}

/** The file's JSON, as saving would write it when there's something to save. */
function JsonPreview({ file, edit }: { file: InFlightFileRead; edit: Edit }) {
  const where = isPublished(file) ? "the portfolio" : "the pull request";
  return (
    <Card>
      <CardHeader>
        <CardTitle>JSON to Upload</CardTitle>
        <CardDescription>
          {edit.next
            ? "What saving writes over the file in the pull request."
            : `The file as ${where} has it.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <JsonCodeBlock value={edit.next ?? edit.savedData} title={file.path} />
      </CardContent>
    </Card>
  );
}
