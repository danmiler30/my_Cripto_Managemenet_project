import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { readSelectedCoinIds } from "../../utils/localStorage";

interface SelectionState {
  selectedIds: string[];
}

const initialState: SelectionState = {
  selectedIds: readSelectedCoinIds(),
};

const selectionSlice = createSlice({
  name: "selection",
  initialState,
  reducers: {
    addCoin(state, action: PayloadAction<string>) {
      if (!state.selectedIds.includes(action.payload) && state.selectedIds.length < 5) {
        state.selectedIds.push(action.payload);
      }
    },
    removeCoin(state, action: PayloadAction<string>) {
      state.selectedIds = state.selectedIds.filter((id) => id !== action.payload);
    },
    replaceCoin(state, action: PayloadAction<{ removeId: string; addId: string }>) {
      state.selectedIds = state.selectedIds.filter((id) => id !== action.payload.removeId);
      if (!state.selectedIds.includes(action.payload.addId)) {
        state.selectedIds.push(action.payload.addId);
      }
    },
  },
});

export const { addCoin, removeCoin, replaceCoin } = selectionSlice.actions;
export default selectionSlice.reducer;
