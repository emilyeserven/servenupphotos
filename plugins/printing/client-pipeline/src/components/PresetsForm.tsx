import { useForm } from "@tanstack/react-form";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { PresetRow } from "#components/PresetRow";
import { printPresetsQuery, savePrintPresetsMutation } from "#queries/presets";
import { BLANK_PRESET, presetsProblem } from "#utils/print-presets";
import { PRESET_SIZES, type PresetSize } from "#utils/print-quality";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { askFirst } from "@servenup/client-pipeline/src/stores/confirm";

/** The print sizes being edited. */
interface FormValues {
  presets: PresetSize[];
}

/**
 * The print size list on Printing's Settings page: edit, add and remove sizes, then Save; Reset puts
 * the standard sizes back. `saved` is the list as saved, or null for the standard sizes.
 */
export function PresetsForm({ saved }: { saved: PresetSize[] | null }) {
  const queryClient = useQueryClient();
  const save = useMutation({
    ...savePrintPresetsMutation,
    onSuccess: (body) => {
      queryClient.setQueryData(printPresetsQuery.queryKey, body);
      form.reset({ presets: body.presets ?? [...PRESET_SIZES] });
    },
  });
  const form = useForm({
    defaultValues: { presets: saved ?? [...PRESET_SIZES] } as FormValues,
    validators: { onChange: ({ value }) => presetsProblem(value.presets) },
    onSubmit: ({ value }) => save.mutateAsync(value.presets),
  });
  const reset = async () => {
    const yes = await askFirst({
      question: "Put back the standard print sizes?",
      note: "Every size here is replaced by the standard list, 4 × 6 in to A2.",
      action: "Reset",
    });
    if (yes) save.mutate([]);
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="presets" mode="array">
        {(list) => (
          <>
            <ul className="flex flex-col gap-2">
              {list.state.value.map((p, i) => (
                <PresetRow
                  key={i}
                  number={i + 1}
                  {...p}
                  onLabel={(label) => list.replaceValue(i, { ...p, label })}
                  onWidth={(width) => list.replaceValue(i, { ...p, width })}
                  onHeight={(height) => list.replaceValue(i, { ...p, height })}
                  onUnit={(unit) => list.replaceValue(i, { ...p, unit })}
                  onRemove={() => list.removeValue(i)}
                />
              ))}
            </ul>
            <Button
              type="button"
              variant="outline"
              className="self-start"
              onClick={() => list.pushValue({ ...BLANK_PRESET })}
            >
              <PlusIcon />
              Add a size
            </Button>
          </>
        )}
      </form.Field>
      <form.Subscribe selector={(s) => [s.canSubmit, s.isDirty, s.errors] as const}>
        {([canSubmit, isDirty, errors]) => (
          <PresetsActions
            canSave={canSubmit && isDirty}
            dirty={isDirty}
            problem={isDirty && errors[0] ? String(errors[0]) : undefined}
            save={save}
            onReset={reset}
          />
        )}
      </form.Subscribe>
    </form>
  );
}

interface PresetsActionsProps {
  /** Whether the list has changes that can be saved. */
  canSave: boolean;
  /** Whether the list differs from what's saved. */
  dirty: boolean;
  /** What's wrong with the list, when something is. */
  problem?: string;
  save: UseMutationResult<unknown, Error, PresetSize[]>;
  onReset: () => void;
}

/** Save, Reset, and what's wrong or what the last save did. */
function PresetsActions({ canSave, dirty, problem, save, onReset }: PresetsActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SaveButton disabled={!canSave} saving={save.isPending} />
      <Button type="button" variant="outline" disabled={save.isPending} onClick={onReset}>
        Reset to the standard sizes
      </Button>
      <SaveNote problem={problem} error={save.error} saved={save.isSuccess && !dirty} />
    </div>
  );
}

/** Save, with a spinner while it saves. */
function SaveButton({ disabled, saving }: { disabled: boolean; saving: boolean }) {
  return (
    <Button type="submit" disabled={disabled || saving}>
      {saving && <Spinner />}
      {saving ? "Saving…" : "Save"}
    </Button>
  );
}

/** What's wrong with the list, why the last save failed, or that it saved. */
function SaveNote(props: { problem?: string; error: Error | null; saved: boolean }) {
  const error = props.problem ?? props.error;
  if (error) return <ErrorNote error={error} />;
  return props.saved ? <p className="text-muted-foreground text-sm">Saved.</p> : null;
}
