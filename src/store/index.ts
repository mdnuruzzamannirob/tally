import { configureStore, type Middleware } from "@reduxjs/toolkit";

import { baseApi } from "./api/base-api";
import authReducer, { clearSession, setSession } from "./slices/auth.slice";
import uiReducer from "./slices/ui.slice";

const sessionBoundary: Middleware = (store) => (next) => (action) => {
  const result = next(action);
  if (clearSession.match(action) || setSession.match(action)) {
    store.dispatch(baseApi.util.resetApiState());
  }
  return result;
};

export const makeStore = () =>
  configureStore({
    reducer: { [baseApi.reducerPath]: baseApi.reducer, auth: authReducer, ui: uiReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(sessionBoundary, baseApi.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
