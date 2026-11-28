import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

import { clearSession, setAccessToken, type AuthState } from "@/store/slices/auth.slice";
import type { ApiEnvelope } from "@/types/api.types";
import { webEnv } from "@/lib/env";
import { withSessionLock } from "./session-lock";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: webEnv.NEXT_PUBLIC_API_URL,
  credentials: "include",
  prepareHeaders: (headers, { getState, arg }) => {
    const accessToken = (getState() as { auth: { accessToken: string | null } }).auth.accessToken;
    const url = typeof arg === "string" ? arg : arg.url;
    if (
      accessToken &&
      !headers.has("Authorization") &&
      url !== "/auth/refresh" &&
      url !== "/auth/logout"
    ) {
      headers.set("Authorization", "Bearer " + accessToken);
    }
    if (url === "/auth/refresh" || url === "/auth/logout") {
      headers.set("X-Requested-With", "XMLHttpRequest");
    }
    return headers;
  },
});

type RefreshOutcome =
  { accessToken: string; error?: never } | { accessToken: null; error: FetchBaseQueryError };

const refreshAccessToken = async (
  api: Parameters<BaseQueryFn>[1],
  extraOptions: Parameters<BaseQueryFn>[2],
): Promise<RefreshOutcome> => {
  const refreshResult = await rawBaseQuery(
    {
      url: "/auth/refresh",
      method: "POST",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    },
    api,
    extraOptions,
  );
  const refreshBody = refreshResult.data as ApiEnvelope<{ accessToken: string }> | undefined;
  if (refreshBody?.success) {
    return { accessToken: refreshBody.data.accessToken };
  }
  return {
    accessToken: null,
    error: refreshResult.error ?? {
      status: 401,
      data: refreshBody,
    },
  };
};

const refreshes = new WeakMap<object, { generation: number; promise: Promise<RefreshOutcome> }>();
const getAuth = (api: Parameters<BaseQueryFn>[1]) => (api.getState() as { auth: AuthState }).auth;
const sessionChanged: FetchBaseQueryError = {
  status: "CUSTOM_ERROR",
  error: "Session changed while the request was in flight.",
};

const getRefreshOutcome = (
  api: Parameters<BaseQueryFn>[1],
  extraOptions: Parameters<BaseQueryFn>[2],
) => {
  const generation = getAuth(api).generation;
  const existing = refreshes.get(api.dispatch);
  if (existing?.generation === generation) return existing.promise;
  const promise = withSessionLock(async (): Promise<RefreshOutcome> => {
    if (getAuth(api).generation !== generation || api.signal.aborted) {
      return { accessToken: null, error: sessionChanged };
    }
    return refreshAccessToken(api, extraOptions);
  }).finally(() => {
    if (refreshes.get(api.dispatch)?.promise === promise) refreshes.delete(api.dispatch);
  });
  refreshes.set(api.dispatch, { generation, promise });
  return promise;
};

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const url = typeof args === "string" ? args : args.url;
  // Invalidate pending reads/refreshes as soon as logout begins, before waiting
  // for the cookie lock or network. A late refresh must never restore this state.
  if (url === "/auth/logout") api.dispatch(clearSession());
  const auth = getAuth(api);
  const generation = auth.generation;
  const isStale = () => getAuth(api).generation !== generation || api.signal.aborted;
  if (url === "/auth/login" || url === "/auth/logout") {
    return withSessionLock(async () => {
      if (isStale()) return { error: sessionChanged };
      const result = await rawBaseQuery(args, api, extraOptions);
      return isStale() ? { error: sessionChanged } : result;
    });
  }
  const shouldBootstrapSession = url === "/auth/me" && !auth.initialized;

  let result;
  if (shouldBootstrapSession) {
    // The access token is memory-only. Restore it before the first /auth/me
    // request so a browser reload produces exactly refresh -> me.
    const refresh = await getRefreshOutcome(api, extraOptions);
    if (isStale()) return { error: sessionChanged };
    if (!refresh.accessToken) {
      api.dispatch(clearSession());
      return {
        error: refresh.error ?? {
          status: 401,
          data: undefined,
        },
      };
    }
    api.dispatch(setAccessToken(refresh.accessToken));
    result = await rawBaseQuery(args, api, extraOptions);
  } else {
    result = await rawBaseQuery(args, api, extraOptions);
  }

  if (isStale()) return { error: sessionChanged };

  if (result.error?.status !== 401 || url === "/auth/refresh" || url === "/auth/logout") {
    return result;
  }

  const errorCode =
    typeof result.error.data === "object" &&
    result.error.data !== null &&
    "error" in result.error.data
      ? (result.error.data as { error?: { code?: unknown } }).error?.code
      : undefined;
  // Only an explicit expired-token response can trigger runtime refresh.
  // Other 401s are application errors and must reach the caller unchanged.
  if (errorCode !== "TOKEN_EXPIRED") return result;

  // Another request may already have refreshed while this expired response was
  // delayed. Reuse that token rather than rotating the shared cookie again.
  if (getAuth(api).accessToken && getAuth(api).accessToken !== auth.accessToken) {
    const retried = await rawBaseQuery(args, api, extraOptions);
    return isStale() ? { error: sessionChanged } : retried;
  }

  const refresh = await getRefreshOutcome(api, extraOptions);
  if (isStale()) return { error: sessionChanged };
  if (!refresh.accessToken) {
    api.dispatch(clearSession());
    return result;
  }

  api.dispatch(setAccessToken(refresh.accessToken));
  const retried = await rawBaseQuery(args, api, extraOptions);
  return isStale() ? { error: sessionChanged } : retried;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Auth",
    "Notifications",
    "Application",
    "Applications",
    "Dashboard",
    "Interview",
    "Interviews",
    "Note",
    "Notes",
    "Tag",
    "Tags",
    "StatusHistory",
    "User",
  ],
  endpoints: () => ({}),
});
