const DEFAULT_API_BASE_URL = "https://qcena.vercel.app/api/dev";

// SHA-256("One thousand and nine hundred seventy nine")
const DEV_API_HASH =
  "42fdbfa0c18a3177969a995d09ce4d68ca64c42bcd0a864a9d611b96111861cb";

export const DEV_API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_BASE_URL
).replace(/\/+$/, "");

export type ApiErrorField = {
  field: string;
  messages: string[];
};

export type ApiEnvelope<T> = {
  success: true;
  data: T;
  ts: string;
};

export type ApiErrorEnvelope = {
  success: false;
  data: {
    code: number;
    message: string;
    fields: ApiErrorField[];
  };
  ts: string;
  path: string;
};

export class ApiClientError extends Error {
  status: number;
  fields: ApiErrorField[];

  constructor(message: string, status = 500, fields: ApiErrorField[] = []) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.fields = fields;
  }
}

export async function devApiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${DEV_API_BASE_URL}${normalizedPath}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-api-hash": DEV_API_HASH,
      ...(options.headers ?? {}),
    },
  });

  let payload: ApiEnvelope<T> | ApiErrorEnvelope | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T> | ApiErrorEnvelope;
  } catch {
    if (!response.ok) {
      throw new ApiClientError(
        `Erro de comunicação com o servidor (${response.status})`,
        response.status,
      );
    }
    throw new ApiClientError("Resposta inválida do servidor", response.status);
  }

  if (!response.ok || !payload || !payload.success) {
    const errPayload = payload as ApiErrorEnvelope | null;
    const message =
      errPayload?.data?.message ??
      `Falha na requisição (${response.status})`;
    const fields = errPayload?.data?.fields ?? [];
    throw new ApiClientError(message, response.status, fields);
  }

  return payload.data;
}
