import "server-only";

import { Prisma } from "@prisma/client";
import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { ZodError, type z } from "zod";
import { i18n } from "@/i18n/config";
import { isValidDevApiHash } from "./dev-auth";
import type {
  ApiEnvelope,
  ApiResponseError,
  ErrorResponse,
  Fields,
} from "./types";

export function apiSuccess<T>(
  data: T,
  status = 200,
): NextResponse<ApiEnvelope<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      ts: new Date().toISOString(),
    },
    { status },
  );
}

export function apiError(
  request: NextRequest,
  code: number,
  message: string,
  fields: Fields[] = [],
): NextResponse<ApiResponseError<ErrorResponse>> {
  return NextResponse.json(
    {
      success: false,
      data: {
        code,
        message,
        fields,
      },
      ts: new Date().toISOString(),
      path: request.nextUrl.pathname,
    },
    { status: code },
  );
}

export function requireDevApiAuth(
  request: NextRequest,
): NextResponse<ApiResponseError<ErrorResponse>> | null {
  if (!isValidDevApiHash(request)) {
    return apiError(
      request,
      401,
      "Unauthorized: missing or invalid security hash header",
    );
  }
  return null;
}

export async function parseJsonBody<TSchema extends z.ZodTypeAny>(
  request: NextRequest,
  schema: TSchema,
): Promise<z.infer<TSchema>> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    throw new InvalidJsonError();
  }

  return schema.parse(rawBody);
}

class InvalidJsonError extends Error {
  constructor() {
    super("Invalid JSON request body");
  }
}

function zodIssuesToFields(error: ZodError): Fields[] {
  const grouped = new Map<string, string[]>();

  for (const issue of error.issues) {
    const field = issue.path.length > 0 ? issue.path.join(".") : "_root";
    const existing = grouped.get(field) ?? [];
    existing.push(issue.message);
    grouped.set(field, existing);
  }

  return Array.from(grouped.entries()).map(([field, messages]) => ({
    field,
    messages,
  }));
}

export function handleDevApiError(
  request: NextRequest,
  error: unknown,
): NextResponse<ApiResponseError<ErrorResponse>> {
  if (error instanceof InvalidJsonError) {
    return apiError(request, 400, error.message);
  }

  if (error instanceof ZodError) {
    return apiError(request, 400, "Validation error", zodIssuesToFields(error));
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = Array.isArray(error.meta?.target)
        ? error.meta.target.map(String)
        : [];
      return apiError(
        request,
        409,
        "A record with the same unique value already exists",
        target.map((field) => ({
          field,
          messages: ["Value must be unique"],
        })),
      );
    }

    if (error.code === "P2025") {
      return apiError(request, 404, "Record not found");
    }

    if (error.code === "P2003") {
      return apiError(request, 400, "Invalid related record reference");
    }
  }

  console.error(
    `[DEV API ERROR] ${request.method} ${request.nextUrl.pathname}`,
    error,
  );
  return apiError(request, 500, "Internal server error");
}

export function revalidateDevCache(
  tags: string[],
  localePaths: string[],
): void {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  for (const locale of i18n.locales) {
    for (const pathSuffix of localePaths) {
      revalidatePath(`/${locale}${pathSuffix}`);
    }
  }
}

export function withDevRoute<TContext = unknown>(
  handler: (request: NextRequest, context: TContext) => Promise<NextResponse>,
) {
  return async (
    request: NextRequest,
    context: TContext,
  ): Promise<NextResponse> => {
    const authError = requireDevApiAuth(request);
    if (authError) {
      return authError;
    }

    try {
      return await handler(request, context);
    } catch (error) {
      return handleDevApiError(request, error);
    }
  };
}
