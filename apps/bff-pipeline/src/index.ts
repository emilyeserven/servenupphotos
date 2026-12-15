import { buildApp } from "#app";
import { env } from "#env";
import { loadBackendTimeouts } from "#utils/backend-timeouts.js";

const app = await buildApp({ clientDist: env.clientDist, basePath: env.basePath });

try {
  await app.listen({ host: env.host, port: env.port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

// In the background, so the BFF answers while the backend starts; until then the relay uses its own table.
void loadBackendTimeouts(app.log);
