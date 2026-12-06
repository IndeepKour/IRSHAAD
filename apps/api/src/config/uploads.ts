import fs from "fs";
import { fileURLToPath } from "url";

/**
 * Uploads live inside the API app (apps/api/uploads) so they survive
 * restarts and can be served statically at /uploads/...
 */
export const UPLOADS_DIR = fileURLToPath(
  new URL("../../uploads", import.meta.url)
);

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
