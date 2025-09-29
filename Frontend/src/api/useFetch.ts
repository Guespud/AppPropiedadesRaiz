import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";

export type FetchMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

type FetchStatus = "idle" | "loading" | "success" | "error";

type RequestInitWithoutBody = Omit<RequestInit, "body" | "signal">;

type ParseSuccess<TData> = (response: Response) => Promise<TData>;

type ParseError<TError> = (response: Response) => Promise<TError>;

export interface UseFetchOptions<TBody, TData, TError>
  extends Omit<RequestInit, "body" | "signal"> {
  /**
   * Cuerpo de la petición. Se serializa automáticamente a JSON si es un objeto plano.
   */
  body?: TBody;
  /**
   * Determina si el hook debe ejecutar la petición inmediatamente cuando cambien sus dependencias.
   */
  auto?: boolean;
  /**
   * URL base alternativa. Si no se especifica, se utiliza la definida en variables de entorno.
   */
  baseUrl?: string;
  /**
   * Permite transformar la respuesta exitosa antes de exponerla a los consumidores.
   */
  parseSuccess?: ParseSuccess<TData>;
  /**
   * Permite transformar la respuesta de error antes de exponerla a los consumidores.
   */
  parseError?: ParseError<TError>;
}

export interface UseFetchResult<TData, TError, TBody = unknown> {
  data: TData | null;
  error: TError | null;
  response: Response | null;
  status: FetchStatus;
  isLoading: boolean;
  execute: FetchExecutor<TBody, TData, TError>;
  reset: () => void;
}

export type FetchExecutor<TBody, TData, TError> = (
  override?: FetchExecuteOptions<TBody, TData, TError>
) => Promise<TData | undefined>;

export type FetchExecuteOptions<TBody, TData, TError> = Partial<
  UseFetchOptions<TBody, TData, TError>
> & {
  input?: string | URL;
};

interface RequestConfig<TBody, TData, TError> {
  input: string | URL;
  init: RequestInitWithoutBody;
  body?: TBody;
  auto: boolean;
  baseUrl?: string;
  parseSuccess?: ParseSuccess<TData>;
  parseError?: ParseError<TError>;
}

interface FetchState<TData, TError> {
  status: FetchStatus;
  data: TData | null;
  error: TError | null;
  response: Response | null;
}

const initialState: FetchState<unknown, unknown> = {
  status: "idle",
  data: null,
  error: null,
  response: null,
};

const DEFAULT_BASE_URL = (() => {
  const env = (import.meta as ImportMeta).env as unknown as Record<string, string | undefined>;
  return env?.VITE_API_BASE_URL || env?.VITE_API_URL || "";
})();

export function useFetch<
  TData = unknown,
  TBody = Record<string, unknown>,
  TError = Error
>(
  input: string | URL,
  options?: UseFetchOptions<TBody, TData, TError>
): UseFetchResult<TData, TError, TBody> {
  const optionsKey = useMemo(() => buildOptionsKey(options), [options]);
  const config = useMemo(
    () => normalizeConfig<TBody, TData, TError>(input, options ?? {}),
    [input, optionsKey]
  );

  const configRef = useRef<RequestConfig<TBody, TData, TError>>(config);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const [state, dispatch] = useReducer(
    (prev: FetchState<TData, TError>, action: FetchStateAction<TData, TError>) =>
      fetchReducer(prev, action),
    initialState as FetchState<TData, TError>
  );

  const execute = useCallback<FetchExecutor<TBody, TData, TError>>(async (override) => {
    const baseConfig = configRef.current;
    const mergedConfig = override
      ? mergeConfigs(baseConfig, normalizeConfig<TBody, TData, TError>(override.input ?? baseConfig.input, override))
      : baseConfig;

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    dispatch({ type: "start" });

    const headers = mergeHeaders(mergedConfig.init.headers, override?.headers);

    try {
      const body = serializeBody(override?.body ?? mergedConfig.body, headers);
      let finalMethod = (override?.method ?? mergedConfig.init.method ?? "GET") as FetchMethod;
      if (body !== undefined && (finalMethod === "GET" || finalMethod === "HEAD")) {
        finalMethod = "POST";
      }
      const requestInit: RequestInit = {
        ...mergedConfig.init,
        ...override,
        method: finalMethod,
        headers,
        body,
        signal: controller.signal,
      };

      const targetUrl = resolveUrl(override?.input ?? mergedConfig.input, override?.baseUrl ?? mergedConfig.baseUrl);

      const response = await fetch(targetUrl, requestInit);

      if (response.ok) {
        const parser = override?.parseSuccess ?? mergedConfig.parseSuccess ?? defaultParseSuccess<TData>;
        const parsed = await parser(response);
        dispatch({ type: "success", data: parsed, response });
        return parsed;
      }

      const parser = override?.parseError ?? mergedConfig.parseError ?? defaultParseError<TError>;
      const parsedError = await parser(response);
      dispatch({ type: "error", error: parsedError, response });
      return Promise.reject(parsedError);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return undefined;
      }

      const normalized = normalizeUnknownError(error) as TError;
      dispatch({ type: "error", error: normalized, response: null });
      return Promise.reject(normalized);
    }
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    dispatch({ type: "reset" });
  }, []);

  useEffect(() => {
    if (!config.auto) return;
    execute();
    return () => {
      controllerRef.current?.abort();
    };
  }, [config, execute]);

  return {
    data: state.data,
    error: state.error,
    response: state.response,
    status: state.status,
    isLoading: state.status === "loading",
    execute,
    reset,
  };
}

type FetchStateAction<TData, TError> =
  | { type: "reset" }
  | { type: "start" }
  | { type: "success"; data: TData; response: Response }
  | { type: "error"; error: TError; response: Response | null };

function fetchReducer<TData, TError>(
  state: FetchState<TData, TError>,
  action: FetchStateAction<TData, TError>
): FetchState<TData, TError> {
  switch (action.type) {
    case "reset":
      return { ...initialState, status: "idle" } as FetchState<TData, TError>;
    case "start":
      return { ...state, status: "loading", error: null, response: null };
    case "success":
      return { status: "success", data: action.data, error: null, response: action.response };
    case "error":
      return { status: "error", data: state.data, error: action.error, response: action.response };
    default:
      return state;
  }
}

function normalizeConfig<TBody, TData, TError>(
  input: string | URL,
  options: Partial<UseFetchOptions<TBody, TData, TError>>
): RequestConfig<TBody, TData, TError> {
  const { auto = true, baseUrl, body, parseSuccess, parseError, headers, ...rest } = options;
  const init: RequestInitWithoutBody = {
    ...rest,
    ...(rest.method ? { method: rest.method } : {}),
    headers,
  };
  return {
    input,
    auto,
    baseUrl,
    body,
    parseSuccess,
    parseError,
    init,
  };
}

function mergeConfigs<TBody, TData, TError>(
  base: RequestConfig<TBody, TData, TError>,
  next: RequestConfig<TBody, TData, TError>
): RequestConfig<TBody, TData, TError> {
  return {
    input: next.input ?? base.input,
    auto: next.auto ?? base.auto,
    baseUrl: next.baseUrl ?? base.baseUrl ?? DEFAULT_BASE_URL,
    body: next.body !== undefined ? next.body : base.body,
    parseSuccess: next.parseSuccess ?? base.parseSuccess,
    parseError: next.parseError ?? base.parseError,
    init: mergeInit(base.init, next.init),
  };
}

function mergeInit(base: RequestInitWithoutBody, next: RequestInitWithoutBody): RequestInitWithoutBody {
  const { headers: baseHeaders, ...baseRest } = base;
  const { headers: nextHeaders, ...nextRest } = next;

  return {
    ...baseRest,
    ...nextRest,
    headers: mergeHeaders(baseHeaders, nextHeaders),
  };
}

function resolveUrl(input: string | URL, baseUrl?: string): string {
  if (input instanceof URL) return input.toString();

  if (/^[a-z][a-z\d+\-.]*:|^\/\//i.test(input)) {
    return input;
  }

  const effectiveBase = baseUrl ?? DEFAULT_BASE_URL;
  if (!effectiveBase) return input;

  const trimmedBase = effectiveBase.endsWith("/") ? effectiveBase.slice(0, -1) : effectiveBase;
  const trimmedInput = input.startsWith("/") ? input.slice(1) : input;

  return `${trimmedBase}/${trimmedInput}`;
}

function mergeHeaders(...headersList: Array<HeadersInit | undefined>): Headers {
  const headers = new Headers();

  headersList.forEach((init) => {
    if (!init) return;
    if (init instanceof Headers) {
      init.forEach((value, key) => headers.set(key, value));
      return;
    }

    if (Array.isArray(init)) {
      init.forEach(([key, value]) => headers.append(key, value));
      return;
    }

    Object.entries(init).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => headers.append(key, v));
      } else if (value !== undefined) {
        headers.set(key, value as string);
      }
    });
  });

  return headers;
}

function serializeBody(body: unknown, headers: Headers): BodyInit | undefined {
  if (body == null) return undefined;

  if (typeof FormData !== "undefined" && body instanceof FormData) return body;
  if (body instanceof URLSearchParams) return body;
  if (body instanceof Blob) return body;
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return body as BodyInit;
  if (typeof body === "string") return body;

  if (typeof body === "object" || typeof body === "number" || typeof body === "boolean") {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return JSON.stringify(body);
  }

  return body as BodyInit | undefined;
}

const defaultParseSuccess = async <TData>(response: Response): Promise<TData> => {
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";

  if (contentType.includes("application/json")) {
    return (await response.json()) as TData;
  }

  if (contentType.includes("text/")) {
    return (await response.text()) as unknown as TData;
  }

  return (await response.arrayBuffer()) as unknown as TData;
};

const defaultParseError = async <TError>(response: Response): Promise<TError> => {
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";

  try {
    if (contentType.includes("application/json")) {
      type JsonObject = Record<string, unknown>;
      const payload = (await response.json().catch(() => ({}))) as JsonObject;
      const err = (payload.error ?? (payload as JsonObject)["Error"]) as JsonObject | undefined;
      const normalized = {
        status: response.status,
        code:
          (payload.code as string | number | undefined) ??
          (err?.code as string | number | undefined) ??
          (err?.errorCode as string | number | undefined) ??
          (payload.errorCode as string | number | undefined) ??
          response.status,
        message:
          (err?.msg as string | undefined) ??
          (payload.message as string | undefined) ??
          (payload.msg as string | undefined) ??
          ((response.statusText) || "Error de solicitud"),
        details: payload,
      };
      return normalized as unknown as TError;
    }

    const text = await response.text();
    const normalized = {
      status: response.status,
      code: response.status,
      message: text || response.statusText || "Error de solicitud",
      details: undefined,
    };
    return normalized as unknown as TError;
  } catch {
    const fallback = {
      status: response.status,
      code: response.status,
      message: response.statusText || "Error de solicitud",
      details: undefined,
    };
    return fallback as unknown as TError;
  }
};

function normalizeUnknownError(error: unknown): Error {
  if (error instanceof Error) return error;
  if (typeof error === "string") return new Error(error);
  return new Error("Error inesperado en la solicitud");
}

function headersToObject(init?: HeadersInit): Record<string, string | string[]> | undefined {
  if (!init) return undefined;
  const map: Record<string, string | string[]> = {};
  if (init instanceof Headers) {
    init.forEach((v, k) => {
      map[k.toLowerCase()] = v;
    });
    return map;
  }
  if (Array.isArray(init)) {
    init.forEach(([k, v]) => {
      const key = String(k).toLowerCase();
      const existing = map[key];
      if (existing == null) map[key] = v as string;
      else map[key] = Array.isArray(existing) ? [...existing, v as string] : [existing as string, v as string];
    });
    return map;
  }
  Object.entries(init).forEach(([k, v]) => {
    if (v === undefined) return;
    map[k.toLowerCase()] = Array.isArray(v) ? v.map(String) : String(v);
  });
  return map;
}

function bodyKey(body: unknown): unknown {
  if (body == null) return undefined;
  if (typeof FormData !== "undefined" && body instanceof FormData) return "[formdata]";
  if (body instanceof URLSearchParams) return `[params:${body.toString()}]`;
  if (body instanceof Blob) return `[blob:${body.type || "unknown"}]`;
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return "[binary]";
  if (typeof body === "string") return body;
  try {
    return JSON.stringify(body);
  } catch {
    return "[unserializable]";
  }
}

function buildOptionsKey(options?: Partial<UseFetchOptions<unknown, unknown, unknown>>): string {
  if (!options) return "[no-options]";
  const key = {
    auto: options.auto ?? true,
    baseUrl: options.baseUrl ?? undefined,
    method: options.method ?? undefined,
    headers: headersToObject(options.headers),
    body: bodyKey((options as { body?: unknown } | undefined)?.body),
  };
  try {
    return JSON.stringify(key);
  } catch {
    return String(Math.random());
  }
}
