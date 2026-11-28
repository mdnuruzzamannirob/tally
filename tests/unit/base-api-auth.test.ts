// @vitest-environment node

import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:4000";
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
});

import type { ApiFailure, ApiSuccess } from "@/types/api.types";
import { authApi } from "@/store/api/auth.api";
import { exportImportApi } from "@/store/api/export-import.api";
import { makeStore } from "@/store";
import { clearSession, setSession } from "@/store/slices/auth.slice";
import { server } from "../mocks/server";

const user = {
  id: "user-auth-test",
  name: "Auth Test",
  email: "auth@example.com",
  emailVerified: true,
  hasPassword: true,
  providers: [],
  preferences: {
    theme: "system" as const,
    defaultLandingPage: "dashboard" as const,
    timeZone: "UTC",
    notificationsEnabled: false,
  },
};

const success = <T>(data: T): ApiSuccess<T> => ({ success: true, message: "ok", data });

const unauthorized = (code: string): ApiFailure => ({
  success: false,
  message: "Unauthorized",
  error: { code },
  meta: { requestId: "auth-test" },
});

afterEach(() => server.resetHandlers());

describe("base API authentication", () => {
  it("does not overwrite B with a refresh response started by A", async () => {
    const store = makeStore();
    const other = { ...user, id: "account-b", email: "b@example.test" };
    let release!: () => void;
    let started!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const seen = new Promise<void>((resolve) => {
      started = resolve;
    });
    server.use(
      http.get("*/auth/me", () =>
        HttpResponse.json(unauthorized("TOKEN_EXPIRED"), { status: 401 }),
      ),
      http.post("*/auth/refresh", async () => {
        started();
        await pending;
        return HttpResponse.json(success({ accessToken: "late-a-token" }));
      }),
    );
    store.dispatch(setSession({ accessToken: "expired-a", user }));
    const request = store.dispatch(authApi.endpoints.currentUser.initiate());
    await seen;
    store.dispatch(setSession({ accessToken: "b", user: other }));
    release();
    await request;
    expect(store.getState().auth).toMatchObject({ accessToken: "b", user: other });
    request.unsubscribe();
  });

  it("clears cached queries when refresh fails, without starting a bootstrap loop", async () => {
    const store = makeStore();
    let refreshes = 0;
    server.use(
      http.get("*/auth/connected-accounts", () =>
        HttpResponse.json(success({ providers: [], hasPassword: true })),
      ),
      http.get("*/auth/me", () =>
        HttpResponse.json(unauthorized("TOKEN_EXPIRED"), { status: 401 }),
      ),
      http.post("*/auth/refresh", () => {
        refreshes++;
        return HttpResponse.json(unauthorized("UNAUTHORIZED"), { status: 401 });
      }),
    );
    store.dispatch(setSession({ accessToken: "expired-a", user }));
    const accounts = store.dispatch(authApi.endpoints.connectedAccounts.initiate());
    await accounts.unwrap();
    const request = store.dispatch(authApi.endpoints.currentUser.initiate());
    await request;
    expect(store.getState().auth).toMatchObject({
      user: null,
      accessToken: null,
      initialized: true,
    });
    expect(authApi.endpoints.connectedAccounts.select()(store.getState()).data).toBeUndefined();
    expect(refreshes).toBe(1);
    accounts.unsubscribe();
    request.unsubscribe();
  });

  it("does not restore credentials when logout starts during refresh", async () => {
    const store = makeStore();
    let release!: () => void;
    let started!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const seen = new Promise<void>((resolve) => {
      started = resolve;
    });
    server.use(
      http.post("*/auth/refresh", async () => {
        started();
        await pending;
        return HttpResponse.json(success({ accessToken: "late-token" }));
      }),
      http.post("*/auth/logout", () => HttpResponse.json(success({}))),
    );
    const initial = store.dispatch(authApi.endpoints.currentUser.initiate());
    await seen;
    const logout = store.dispatch(authApi.endpoints.logout.initiate());
    expect(store.getState().auth.accessToken).toBeNull();
    release();
    await Promise.all([initial, logout]);
    expect(store.getState().auth).toMatchObject({
      accessToken: null,
      user: null,
      initialized: true,
    });
    initial.unsubscribe();
  });

  it("ignores a profile response from A after switching to B", async () => {
    const store = makeStore();
    const other = { ...user, id: "account-b", email: "b@example.test" };
    let release!: () => void;
    let started!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const seen = new Promise<void>((resolve) => {
      started = resolve;
    });
    server.use(
      http.get("*/auth/me", async () => {
        started();
        await pending;
        return HttpResponse.json(success(user));
      }),
    );
    store.dispatch(setSession({ accessToken: "a", user }));
    const first = store.dispatch(authApi.endpoints.currentUser.initiate());
    await seen;
    store.dispatch(setSession({ accessToken: "b", user: other }));
    release();
    await first;
    expect(store.getState().auth).toMatchObject({ accessToken: "b", user: other });
    expect(authApi.endpoints.currentUser.select()(store.getState()).data).toBeUndefined();
    first.unsubscribe();
  });

  it("does not share bootstrap credentials between independent stores", async () => {
    let refreshes = 0;
    server.use(
      http.post("*/auth/refresh", () =>
        HttpResponse.json(success({ accessToken: `token-${++refreshes}` })),
      ),
      http.get("*/auth/me", () => HttpResponse.json(success(user))),
    );
    const a = makeStore();
    const b = makeStore();
    const first = a.dispatch(authApi.endpoints.currentUser.initiate());
    const second = b.dispatch(authApi.endpoints.currentUser.initiate());
    await Promise.all([first, second]);
    expect(refreshes).toBe(2);
    expect(a.getState().auth.accessToken).not.toBe(b.getState().auth.accessToken);
    first.unsubscribe();
    second.unsubscribe();
  });

  it.each(["exportJson", "exportCsv"] as const)(
    "rejects %s errors without returning a download",
    async (endpoint) => {
      const store = makeStore();
      store.dispatch(setSession({ accessToken: "invalid", user }));
      server.use(
        http.get("*/export/:format", () =>
          HttpResponse.json(unauthorized("UNAUTHORIZED"), { status: 401 }),
        ),
      );
      await expect(
        store.dispatch(exportImportApi.endpoints[endpoint].initiate()).unwrap(),
      ).rejects.toMatchObject({ status: 401, data: unauthorized("UNAUTHORIZED") });
    },
  );

  it("does not reuse account A's cached profile after login as B", async () => {
    const store = makeStore();
    const other = { ...user, id: "account-b", email: "b@example.test" };
    store.dispatch(setSession({ accessToken: "account-a", user }));
    server.use(
      http.get("*/auth/me", ({ request }) =>
        HttpResponse.json(
          success(request.headers.get("authorization") === "Bearer account-a" ? user : other),
        ),
      ),
    );
    const first = store.dispatch(authApi.endpoints.currentUser.initiate());
    await first.unwrap();
    first.unsubscribe();
    store.dispatch(clearSession());
    store.dispatch(setSession({ accessToken: "account-b", user: other }));
    const second = store.dispatch(authApi.endpoints.currentUser.initiate());
    await expect(second.unwrap()).resolves.toEqual(other);
    second.unsubscribe();
  });

  it("retries late expired responses with the current token without a second refresh", async () => {
    const store = makeStore();
    let release!: () => void;
    let started!: () => void;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const seen = new Promise<void>((resolve) => {
      started = resolve;
    });
    let refreshes = 0;
    server.use(
      http.get("*/auth/me", ({ request }) =>
        request.headers.get("authorization") === "Bearer old"
          ? HttpResponse.json(unauthorized("TOKEN_EXPIRED"), { status: 401 })
          : HttpResponse.json(success(user)),
      ),
      http.get("*/auth/connected-accounts", async ({ request }) => {
        if (request.headers.get("authorization") === "Bearer old") {
          started();
          await pending;
          return HttpResponse.json(unauthorized("TOKEN_EXPIRED"), { status: 401 });
        }
        return HttpResponse.json(success({ providers: [], hasPassword: true }));
      }),
      http.post("*/auth/refresh", () => {
        refreshes++;
        return HttpResponse.json(success({ accessToken: "new" }));
      }),
    );
    store.dispatch(setSession({ accessToken: "old", user }));
    const late = store.dispatch(authApi.endpoints.connectedAccounts.initiate());
    await seen;
    const fast = store.dispatch(authApi.endpoints.currentUser.initiate());
    await fast.unwrap();
    release();
    await late.unwrap();
    expect(refreshes).toBe(1);
    fast.unsubscribe();
    late.unsubscribe();
  });

  it.each(["exportJson", "exportCsv"] as const)(
    "refreshes expired %s and preserves download contents",
    async (endpoint) => {
      const store = makeStore();
      let refreshes = 0;
      server.use(
        http.get("*/export/:format", ({ request }) =>
          request.headers.get("authorization") === "Bearer old"
            ? HttpResponse.json(unauthorized("TOKEN_EXPIRED"), { status: 401 })
            : new HttpResponse("download-content", {
                headers: { "Content-Disposition": 'attachment; filename="saved.backup"' },
              }),
        ),
        http.post("*/auth/refresh", () => {
          refreshes++;
          return HttpResponse.json(success({ accessToken: "new" }));
        }),
      );
      store.dispatch(setSession({ accessToken: "old", user }));
      const result = await store.dispatch(exportImportApi.endpoints[endpoint].initiate()).unwrap();
      expect(await result.blob.text()).toBe("download-content");
      expect(result.filename).toBe("saved.backup");
      expect(refreshes).toBe(1);
    },
  );

  it("refreshes before the initial /auth/me request after a full reload", async () => {
    const store = makeStore();
    const newToken = "bootstrapped-access-token";
    const authorizationHeaders: string[] = [];
    let meCalls = 0;
    let refreshCalls = 0;

    server.use(
      http.get("*/auth/me", ({ request }) => {
        meCalls += 1;
        authorizationHeaders.push(request.headers.get("authorization") ?? "");
        return HttpResponse.json(success(user));
      }),
      http.post("*/auth/refresh", () => {
        refreshCalls += 1;
        return HttpResponse.json(success({ accessToken: newToken }));
      }),
    );

    const request = store.dispatch(authApi.endpoints.currentUser.initiate());
    await expect(request.unwrap()).resolves.toEqual(user);
    request.unsubscribe();

    expect(refreshCalls).toBe(1);
    expect(meCalls).toBe(1);
    expect(authorizationHeaders).toEqual(["Bearer bootstrapped-access-token"]);
  });

  it("refreshes once and retries an expired request with the new token", async () => {
    const store = makeStore();
    const newToken = "new-access-token";
    const authorizationHeaders: string[] = [];
    let meCalls = 0;
    let refreshCalls = 0;

    server.use(
      http.get("*/auth/me", ({ request }) => {
        meCalls += 1;
        authorizationHeaders.push(request.headers.get("authorization") ?? "");
        if (meCalls === 1) {
          return HttpResponse.json(unauthorized("TOKEN_EXPIRED"), { status: 401 });
        }
        return HttpResponse.json(success(user));
      }),
      http.post("*/auth/refresh", () => {
        refreshCalls += 1;
        return HttpResponse.json(success({ accessToken: newToken }));
      }),
    );

    store.dispatch(setSession({ accessToken: "expired-access-token", user }));
    const request = store.dispatch(authApi.endpoints.currentUser.initiate());
    await expect(request.unwrap()).resolves.toEqual(user);
    request.unsubscribe();

    expect(refreshCalls).toBe(1);
    expect(meCalls).toBe(2);
    expect(authorizationHeaders).toEqual([
      "Bearer expired-access-token",
      "Bearer new-access-token",
    ]);
  });

  it("shares one refresh request across concurrent expired API calls", async () => {
    const store = makeStore();
    const newToken = "concurrent-new-token";
    let refreshCalls = 0;
    const authorizationHeaders: string[] = [];

    server.use(
      http.get("*/auth/me", ({ request }) => {
        const authorization = request.headers.get("authorization") ?? "";
        authorizationHeaders.push(authorization);
        if (authorization === "Bearer expired-access-token") {
          return HttpResponse.json(unauthorized("TOKEN_EXPIRED"), { status: 401 });
        }
        return HttpResponse.json(success(user));
      }),
      http.get("*/auth/connected-accounts", ({ request }) => {
        const authorization = request.headers.get("authorization") ?? "";
        authorizationHeaders.push(authorization);
        if (authorization === "Bearer expired-access-token") {
          return HttpResponse.json(unauthorized("TOKEN_EXPIRED"), { status: 401 });
        }
        return HttpResponse.json(success({ providers: [], hasPassword: true }));
      }),
      http.post("*/auth/refresh", async ({ request }) => {
        refreshCalls += 1;
        expect(request.headers.get("authorization")).toBeNull();
        await new Promise((resolve) => setTimeout(resolve, 20));
        return HttpResponse.json(success({ accessToken: newToken }));
      }),
    );

    store.dispatch(setSession({ accessToken: "expired-access-token", user }));
    const userRequest = store.dispatch(authApi.endpoints.currentUser.initiate());
    const accountsRequest = store.dispatch(authApi.endpoints.connectedAccounts.initiate());
    await expect(Promise.all([userRequest.unwrap(), accountsRequest.unwrap()])).resolves.toEqual([
      user,
      { providers: [], hasPassword: true },
    ]);
    userRequest.unsubscribe();
    accountsRequest.unsubscribe();

    expect(refreshCalls).toBe(1);
    expect(authorizationHeaders).toEqual([
      "Bearer expired-access-token",
      "Bearer expired-access-token",
      "Bearer " + newToken,
      "Bearer " + newToken,
    ]);
  });

  it("does not refresh for a non-expiry 401 when an access token exists", async () => {
    const store = makeStore();
    let refreshCalls = 0;

    server.use(
      http.get("*/auth/me", () => HttpResponse.json(unauthorized("UNAUTHORIZED"), { status: 401 })),
      http.post("*/auth/refresh", () => {
        refreshCalls += 1;
        return HttpResponse.json(success({ accessToken: "unexpected-token" }));
      }),
    );

    store.dispatch(setSession({ accessToken: "invalid-access-token", user }));
    const request = store.dispatch(authApi.endpoints.currentUser.initiate());
    await expect(request.unwrap()).rejects.toBeDefined();
    request.unsubscribe();

    expect(refreshCalls).toBe(0);
  });

  it("does not keep refreshing after the session has been initialized and cleared", async () => {
    const store = makeStore();
    let refreshCalls = 0;

    server.use(
      http.get("*/auth/me", () => HttpResponse.json(unauthorized("UNAUTHORIZED"), { status: 401 })),
      http.post("*/auth/refresh", () => {
        refreshCalls += 1;
        return HttpResponse.json(success({ accessToken: "unexpected-token" }));
      }),
    );

    store.dispatch(clearSession());
    const request = store.dispatch(authApi.endpoints.currentUser.initiate());
    await expect(request.unwrap()).rejects.toBeDefined();
    request.unsubscribe();

    expect(refreshCalls).toBe(0);
  });
});
