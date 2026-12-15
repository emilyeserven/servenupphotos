import {
  byName,
  newEntryId,
  settingEntries,
  settingMutations,
} from "@servenup/client-pipeline/src/queries/data-files";
import type { CaptionTemplate } from "@servenup/shared/utils/caption-place-form";

function isTemplate(value: unknown): value is CaptionTemplate {
  return typeof (value as Partial<CaptionTemplate> | null)?.template === "string";
}

/** The caption templates as the next Commit will have them: CAPTIONS.json with the changes since, by name. */
export const captionTemplates = settingEntries("captions", isTemplate, byName);

/** The ID a new template gets, such as `instagram-travel`. */
export const captionTemplateId = newEntryId;

const templateMutations = settingMutations<CaptionTemplate>("captions");

/** Saves a caption template, new or changed, as a change waiting for Commit. */
export const saveCaptionTemplateMutation = templateMutations.save;

/** Removes a caption template, as a change waiting for Commit. */
export const deleteCaptionTemplateMutation = templateMutations.remove;
