import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./authSlice";

import { persistStore, persistReducer } from "redux-persist";

import sessionStorageAdapter from "./sessionStorage";

const persistConfig = {
  key: "auth",
  storage: sessionStorageAdapter,
  whitelist: ["user", "accessToken", "isAuthenticated"],
};

const persistedAuthReducer = persistReducer(persistConfig, authReducer);

export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
