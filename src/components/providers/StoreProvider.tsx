"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { setupListeners } from "@reduxjs/toolkit/query";

import { makeStore } from "@/store";
import { clearSession } from "@/store/slices/auth.slice";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);
  useEffect(() => setupListeners(store.dispatch), [store]);
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel("tally-session-boundary");
    let generation = store.getState().auth.generation;
    let remote = false;
    const unsubscribe = store.subscribe(() => {
      const next = store.getState().auth.generation;
      if (next !== generation) {
        generation = next;
        if (!remote) channel.postMessage("invalidate");
      }
    });
    channel.onmessage = (event) => {
      if (event.data !== "invalidate") return;
      remote = true;
      store.dispatch(clearSession());
      remote = false;
    };
    return () => {
      unsubscribe();
      channel.close();
    };
  }, [store]);
  return <Provider store={store}>{children}</Provider>;
}
