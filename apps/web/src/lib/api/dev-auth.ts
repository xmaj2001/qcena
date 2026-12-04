import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

const DEV_API_SECRET_TEXT = "One thousand and nine hundred seventy nine";

export const DEV_API_EXPECTED_HASH = createHash("sha256")
  .update(DEV_API_SECRET_TEXT, "utf8")
  .digest("hex");

function extractProvidedHash(request: NextRequest): string | null {
  const directHash =
    request.headers.get("x-api-hash") ?? request.headers.get("x-api-key");
  if (directHash?.trim()) {
    return directHash.trim().toLowerCase();
  }

  const authorization = request.headers.get("authorization");
  if (authorization) {
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (match?.[1]?.trim()) {
      return match[1].trim().toLowerCase();
    }
  }

  return null;
}

export function isValidDevApiHash(request: NextRequest): boolean {
  const provided = extractProvidedHash(request);
  if (!provided) {
    return false;
  }

  const providedBuffer = Buffer.from(provided, "utf8");
  const expectedBuffer = Buffer.from(DEV_API_EXPECTED_HASH, "utf8");

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, expectedBuffer);
}
