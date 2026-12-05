import { useMutation } from "@tanstack/react-query";
import { BotIcon } from "lucide-react";
import { useState } from "react";
import { ModelPicker } from "#components/ModelPicker";
import { type SendResult, sendToHermesMutation } from "#queries/hermes";
import { useModelPicksStore } from "#stores/model-picks";
import { HERMES_DEFAULT, type ModelChoice, answeredByAnother } from "#utils/model-choice";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/**
 * Above an answer box: the model to use, Send to Hermes, and a New session switch. Sending puts
 * Hermes's reply in the box, ready to review, and says which session and model answered.
 */
export function SendToHermes({
  feature,
  prompt,
  disabled,
  onAnswer,
}: PropsOf<"paste-answer.send">) {
  const picked = useModelPicksStore((state) => state.picks[feature] ?? HERMES_DEFAULT);
  const pick = useModelPicksStore((state) => state.pick);
  const [newSession, setNewSession] = useState(false);
  const send = useMutation({
    ...sendToHermesMutation,
    onSuccess: (result) => {
      onAnswer(result.answer);
      setNewSession(false);
    },
  });
  const busy = send.isPending;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <ModelPicker value={picked} onChange={(choice) => pick(feature, choice)} disabled={busy} />
        <SendButton
          busy={busy}
          disabled={disabled}
          onClick={() => send.mutate({ feature, prompt: prompt(), ...picked, newSession })}
        />
        <NewSessionBox checked={newSession} disabled={busy} onChange={setNewSession} />
      </div>
      <ErrorNote error={send.error} />
      {send.data && <Answered result={send.data} picked={picked} />}
    </div>
  );
}

interface SendButtonProps {
  /** True while Hermes is answering. */
  busy: boolean;
  /** True while the prompt can't be made yet. */
  disabled: boolean;
  onClick: () => void;
}

/** Send to Hermes, with a spinner while Hermes answers. */
function SendButton({ busy, disabled, onClick }: SendButtonProps) {
  return (
    <Button type="button" variant="secondary" disabled={disabled || busy} onClick={onClick}>
      {busy ? <Spinner /> : <BotIcon />}
      {busy ? "Waiting for Hermes…" : "Send to Hermes"}
    </Button>
  );
}

interface NewSessionBoxProps {
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}

/** Starts a fresh Hermes session for the page with the next send, instead of continuing its last. */
function NewSessionBox({ checked, disabled, onChange }: NewSessionBoxProps) {
  return (
    <label className="text-muted-foreground flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      New session
    </label>
  );
}

/** Which Hermes session and model answered, and a note when it wasn't the model picked. */
function Answered({ result, picked }: { result: SendResult; picked: ModelChoice }) {
  const by = result.model ? ` by ${result.model}` : "";
  return (
    <p className="text-muted-foreground text-sm">
      Answered{by} in “{result.sessionTitle}”. Review it below.
      {answeredByAnother(picked, result) &&
        " That isn't the model picked: this session's model was set in Hermes with /model, which wins. Tick New session to use the picked one."}
    </p>
  );
}
