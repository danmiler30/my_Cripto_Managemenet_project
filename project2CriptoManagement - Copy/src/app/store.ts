import { configureStore } from "@reduxjs/toolkit";
import coinsReducer from "../features/coins/coinsSlice";
import selectionReducer from "../features/selection/selectionSlice";
import uiReducer from "../features/ui/uiSlice";
import { saveSelectedCoinIds } from "../utils/localStorage";

export const store = configureStore({
  reducer: {
    coins: coinsReducer,
    selection: selectionReducer,
    ui: uiReducer,
  },
});

let previous = store.getState().selection.selectedIds;

store.subscribe(() => {
  const current = store.getState().selection.selectedIds;
  if (current !== previous) {
    saveSelectedCoinIds(current);
    previous = current;
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
