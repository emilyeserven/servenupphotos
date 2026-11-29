import { Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import type { FastifyBaseLogger, FastifyReply } from "fastify";
import { env } from "../env.js";

/**
 * Forwards a request to the Go backend and relays its response, JSON or otherwise (such as a
 * resized photo). When the backend doesn't answer, it sends a 504 for a timeout, or a 502 saying
 * whether the backend couldn't be reached or dropped the request.
 */
export async function relayToBackend(
  reply: FastifyReply,
  log: FastifyBaseLogger,
  path: string,
  init: RequestInit & {
    timeoutMs: number;
    /** Response headers to pass on to the client, besides the content type. */
    relayHeaders?: readonly string[];
  },
) {
  const { timeoutMs, relayHeaders = [], ...rest } = init;
  try {
    const res = await fetch(`${env.apiUrl}${path}`, {
      ...rest,
      signal: AbortSignal.timeout(timeoutMs),
    });
    return await sendResponse(reply, res, relayHeaders);
  } catch (error) {
    log.error(error, "be-pipeline request failed");
    const failure = relayFailure(error, path, timeoutMs);
    return sendFailure(reply, failure, relayHeaders);
  }
}

/**
 * Sends why the backend gave no answer as JSON. The backend may have stopped part way through its
 * answer, after its type (such as a PDF's) and headers were copied onto the reply, so those are
 * taken off first: Fastify refuses to send JSON as a PDF.
 */
function sendFailure(
  reply: FastifyReply,
  failure: { status: number; message: string },
  relayHeaders: readonly string[],
) {
  for (const name of relayHeaders) reply.removeHeader(name);
  return reply.code(failure.status).type("application/json").send({ message: failure.message });
}

/** Why a request to the backend got no answer, as a status and a message fit to show. */
function relayFailure(error: unknown, path: string, timeoutMs: number) {
  if (error instanceof Error && error.name === "TimeoutError") {
    return {
      status: 504,
      message: `The backend didn't answer ${path} within ${Math.round(timeoutMs / 1000)} seconds. It may still be working; its terminal says what it's doing.`,
    };
  }
  const code = errorCode(error);
  if (code === "ECONNREFUSED") {
    return {
      status: 502,
      message: `Couldn't reach the backend at ${env.apiUrl} (connection refused). Is be-pipeline running?`,
    };
  }
  return {
    status: 502,
    message: `The backend stopped answering ${path} (${code}). It may have crashed; its terminal shows why.`,
  };
}

/** The system error code under a failed fetch, such as ECONNREFUSED, or its message. */
function errorCode(error: unknown): string {
  const cause = error instanceof Error ? (error.cause as { code?: string } | undefined) : undefined;
  return cause?.code ?? String(error);
}

/**
 * The size above which a body is streamed on as it arrives instead of read whole first: a photo
 * book's PDF holds every photo's original JPEG and can be gigabytes, more than the BFF should hold.
 */
const STREAM_ABOVE_BYTES = 64 * 1024 * 1024;

/**
 * Sends the backend's response on: its status, the named headers, and its body as JSON or bytes.
 * A body over STREAM_ABOVE_BYTES streams through, so a backend that drops it part way leaves the
 * download cut short rather than answering with JSON; a smaller one is read whole first.
 */
async function sendResponse(reply: FastifyReply, res: Response, relayHeaders: readonly string[]) {
  copyHeaders(reply, res, relayHeaders);
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.startsWith("application/json")) {
    return reply.code(res.status).send(await res.json());
  }
  const length = Number(res.headers.get("content-length") ?? 0);
  if (res.body && length > STREAM_ABOVE_BYTES) {
    return reply
      .code(res.status)
      .type(contentType)
      .header("content-length", length)
      .send(Readable.fromWeb(res.body as WebReadableStream));
  }
  return reply
    .code(res.status)
    .type(contentType)
    .send(Buffer.from(await res.arrayBuffer()));
}

function copyHeaders(reply: FastifyReply, res: Response, names: readonly string[]) {
  for (const name of names) {
    const value = res.headers.get(name);
    if (value !== null) reply.header(name, value);
  }
}
