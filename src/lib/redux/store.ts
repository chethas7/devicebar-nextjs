// src/lib/redux/store.ts
import { configureStore } from "@reduxjs/toolkit";
import modalReducer from "./slices/modalSlice";
import authReducer from "./slices/authSlice"; // Import the auth reducer

export const makeStore = () => {
  return configureStore({
    reducer: {
      modal: modalReducer,
      auth: authReducer, // Add the auth reducer here
    },
    devTools: process.env.NODE_ENV !== "production",
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
