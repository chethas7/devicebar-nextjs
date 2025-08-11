// src/lib/redux/slices/authSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UserData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string;
  isAdmin: boolean;
}

interface AuthState {
  isLoggedIn: boolean;
  user: UserData | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isLoggedIn: false,
  user: null,
  token: null,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (
      state,
      action: PayloadAction<{ user: UserData; token: string }>
    ) => {
      console.log(
        "Redux: loginSuccess dispatched with user data:",
        action.payload.user
      ); // DEBUG LOG
      state.isLoggedIn = true;
      state.user = {
        ...action.payload.user,
        isAdmin: !!action.payload.user.isAdmin,
      };
      state.token = action.payload.token;
      state.isLoading = false;
      state.error = null;
      if (typeof window !== "undefined") {
        localStorage.setItem("userToken", action.payload.token);
        localStorage.setItem("userInfo", JSON.stringify(state.user));
      }
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoggedIn = false;
      state.user = null;
      state.token = null;
      state.isLoading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
      state.token = null;
      state.isLoading = false;
      state.error = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem("userToken");
        localStorage.removeItem("userInfo");
      }
    },
    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    initializeAuth: (state) => {
      if (typeof window !== "undefined") {
        const storedToken = localStorage.getItem("userToken");
        const storedUserInfo = localStorage.getItem("userInfo");
        if (storedToken && storedUserInfo) {
          try {
            const user = JSON.parse(storedUserInfo);
            state.isLoggedIn = true;
            state.user = {
              id: user.id,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              profileImage: user.profileImage,
              isAdmin: !!user.isAdmin,
            };
            state.token = storedToken;
          } catch (e) {
            console.error("Failed to parse user info from localStorage", e);
            localStorage.removeItem("userToken");
            localStorage.removeItem("userInfo");
          }
        }
      }
    },
  },
});

export const {
  loginSuccess,
  loginFailure,
  logout,
  setAuthLoading,
  clearAuthError,
  initializeAuth,
} = authSlice.actions;
export default authSlice.reducer;
