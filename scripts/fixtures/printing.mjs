// Sample answers for the Printing plugin's routes (plugins/printing/be-pipeline/presets.go).

/** The sample answers for the Printing routes, keyed "METHOD /api/path": the standard sizes. */
export function printingFixtures() {
  return {
    "GET /api/printing/presets": { presets: null },
    "PUT /api/printing/presets": ({ body }) => ({
      presets: body?.presets?.length ? body.presets : null,
    }),
  };
}
