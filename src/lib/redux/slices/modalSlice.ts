// src/lib/redux/slices/modalSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Define types for the modal state
export type ModalType = "login" | "signup" | "otp-verification" | null;

interface ModalState {
  isOpen: boolean;
  type: ModalType;
  data: any; // For any data passed to the modal (e.g., email for OTP verification)
}

const initialState: ModalState = {
  isOpen: false,
  type: null,
  data: null,
};

const modalSlice = createSlice({
  name: "modal",
  initialState,
  reducers: {
    openModal: (
      state,
      action: PayloadAction<{ type: ModalType; data?: any }>
    ) => {
      state.isOpen = true;
      state.type = action.payload.type;
      state.data = action.payload.data || null;
    },
    closeModal: (state) => {
      state.isOpen = false;
      state.type = null;
      state.data = null;
    },
    setModalType: (state, action: PayloadAction<ModalType>) => {
      state.type = action.payload;
    },
    setModalData: (state, action: PayloadAction<any>) => {
      state.data = action.payload;
    },
  },
});

// Export action creators
export const { openModal, closeModal, setModalType, setModalData } =
  modalSlice.actions;

// Export the reducer
export default modalSlice.reducer;
