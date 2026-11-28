"use client";

import { useEffect, useRef } from "react";

import { useLazyCurrentUserQuery } from "@/store/api/auth.api";

export function SessionBootstrap() {
  const [loadUser] = useLazyCurrentUserQuery();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    // baseQueryWithReauth restores the access token before /auth/me after a
    // full reload. The callback page waits for this same request to finish.
    // The endpoint applies the profile only while its session generation is
    // current; callbacks here could otherwise restore a logged-out account.
    void loadUser();
  }, [loadUser]);

  return null;
}
