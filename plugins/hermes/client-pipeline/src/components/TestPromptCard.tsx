import { useMutation } from "@tanstack/react-query";
import { SendIcon } from "lucide-react";
import { HermesPickers } from "#components/HermesPickers";
import { useHermesPick } from "#hooks/use-hermes-pick";
import { type SendResult, sendToHermesMutation } from "#queries/hermes";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";

/** The page name the test prompt is sent under, so it keeps one Hermes session per profile. */
const FEATURE = "Test prompt";

/** The test prompt: short, so it answers fast, and it asks which model answered. */
const PROMPT =
  "This is a test from the ServenUp photo pipeline. Reply in one short sentence saying hello and which model you are.";

/** Sends a short prompt to the picked profile and model with the saved settings, and shows the reply. */
export function TestPromptCard() {
  const [picked, pick] = useHermesPick(FEATURE);
  const send = useMutation(sendToHermesMutation);
  const busy = send.isPending;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Test prompt</CardTitle>
        <CardDescription>
          Sends a one-line prompt with the saved settings, to check that a profile and model answer.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <HermesPickers value={picked} onChange={pick} disabled={busy} />
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() =>
              send.mutate({ feature: FEATURE, prompt: PROMPT, ...picked, newSession: false })
            }
          >
            {busy ? <Spinner /> : <SendIcon />}
            {busy ? "Waiting for Hermes…" : "Send test prompt"}
          </Button>
        </div>
        <ErrorNote error={send.error} />
        {send.data && <TestReply result={send.data} />}
      </CardContent>
    </Card>
  );
}

/** Hermes's reply to the test prompt, and which model answered in which session. */
function TestReply({ result }: { result: SendResult }) {
  const by = result.model
    ? `${result.model}${result.provider ? ` (${result.provider})` : ""}`
    : "Hermes";
  return (
    <div className="flex flex-col gap-1">
      <p className="bg-muted rounded-md px-3 py-2 text-sm whitespace-pre-wrap">{result.answer}</p>
      <p className="text-muted-foreground text-xs">
        Answered by {by} in “{result.sessionTitle}”.
      </p>
    </div>
  );
}
