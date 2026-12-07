import { existsSync } from "node:fs";
import fastifyCompress from "@fastify/compress";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance } from "fastify";
import { areasRoutes } from "#routes/areas.js";
import { basemapRoutes } from "#routes/basemap.js";
import { healthRoutes } from "#routes/health.js";
import { relayRoutes } from "#routes/relay.js";
import { transitRoutes } from "#routes/transit.js";
import { basePrefix, isNearMiss, matchPrefix, stripPrefix } from "#utils/base-path.js";

/** What the BFF is built from: where the client's build is, and the sub-path it's served under. */
export interface AppOptions {
  /** The built client-pipeline's folder; served only when it exists. */
  clientDist: string;
  /** The sub-path from BASE_URL, as `normalizeBasePath` writes it: "/" or such as "/photo-pipeline/". */
  basePath: string;
  /** Whether Fastify logs each request. */
  logger?: boolean;
}

/** The cache header for a file whose name changes whenever its content does. */
const IMMUTABLE = "public, max-age=31536000, immutable";

/** Whether filePath is one of Vite's built files in assets/, named by a hash of its content. */
function isHashedAsset(filePath: string): boolean {
  return /[\\/]assets[\\/]/.test(filePath);
}

/**
 * The BFF: the `/api` routes, the built client and its page fallback. Behind a proxy that keeps a
 * sub-path (BASE_URL, such as "/photo-pipeline"), every request under it is routed as if it came
 * without it, and the bare sub-path is sent on to the sub-path with a slash; requests without it,
 * such as straight to the BFF's port, are routed as they came (docs/base-path.md).
 */
export async function buildApp({
  clientDist,
  basePath,
  logger = true,
}: AppOptions): Promise<FastifyInstance> {
  const prefix = basePrefix(basePath);
  // rewriteUrl runs before routing, so every route, hook and plugin below sees the path without the
  // prefix, and request.originalUrl keeps the one the browser asked for.
  const app = Fastify({ logger, rewriteUrl: (req) => stripPrefix(req.url ?? "/", prefix) });

  // Gzip JSON, scripts and styles (images are already compressed and pass through as they are), so
  // the photo lists and the app's code reach a browser on another computer, such as over Tailscale to
  // a Raspberry Pi, in a fraction of the bytes. Gzip alone, since brotli costs a Pi far more time.
  await app.register(fastifyCompress, { encodings: ["gzip"] });

  await app.register(
    async (api) => {
      await api.register(healthRoutes);
      // Answered here, not relayed: routes that need no GitHub, R2 or image work (docs/bff-routes.md).
      await api.register(areasRoutes);
      await api.register(basemapRoutes);
      await api.register(transitRoutes);
      await api.register(relayRoutes);
    },
    { prefix: "/api" },
  );

  if (prefix) {
    // "/photo-pipeline" to "/photo-pipeline/", so the page's relative paths resolve under the
    // sub-path. A path, not a whole URL: the proxy's https and host aren't what the BFF sees.
    app.get(prefix, (request, reply) => {
      const match = matchPrefix(request.url, prefix);
      return reply.redirect(match.kind === "bare" ? match.location : `${prefix}/`);
    });
  }

  // In production, serve the built client and fall back to index.html for client-side routes.
  if (existsSync(clientDist)) {
    await app.register(fastifyStatic, {
      root: clientDist,
      // Vite names each file in assets/ by a hash of its content, so a browser can keep it for good
      // and open a page without asking the server about its code first. index.html isn't hashed, so
      // it's checked each time, which is how a new deploy's files are found.
      setHeaders: (reply, filePath) => {
        reply.header("cache-control", isHashedAsset(filePath) ? IMMUTABLE : "no-cache");
      },
    });
    app.setNotFoundHandler((request, reply) => {
      const page =
        request.method === "GET" &&
        !request.url.startsWith("/api") &&
        !isNearMiss(request.originalUrl, prefix);
      if (page) return reply.sendFile("index.html");
      return reply.code(404).send({ message: "Not found" });
    });
  }

  return app;
}
