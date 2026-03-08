import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { fetchCoinPrices, fetchTopCoins } from "../../api/coinGeckoApi";
import type { CoinDetailCache, CoinMarket } from "../../types/coin";

interface CoinDetailsState {
  status: "idle" | "loading" | "succeeded" | "failed";
  data?: CoinDetailCache;
  error?: string;
}

interface CoinsState {
  items: CoinMarket[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  lastFetched: number | null;
  detailsById: Record<string, CoinDetailsState>;
}

const initialState: CoinsState = {
  items: [],
  status: "idle",
  error: null,
  lastFetched: null,
  detailsById: {},
};

export const loadTopCoins = createAsyncThunk("coins/loadTopCoins", async () => {
  return fetchTopCoins();
});

export const loadCoinPrices = createAsyncThunk(
  "coins/loadCoinPrices",
  async (coinId: string) => {
    const prices = await fetchCoinPrices(coinId);
    return {
      coinId,
      data: {
        prices,
        updatedAt: Date.now(),
      },
    };
  },
);

const coinsSlice = createSlice({
  name: "coins",
  initialState,
  reducers: {
    setCoins(state, action: PayloadAction<CoinMarket[]>) {
      state.items = action.payload;
      state.lastFetched = Date.now();
      state.status = "succeeded";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTopCoins.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadTopCoins.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = "succeeded";
        state.lastFetched = Date.now();
      })
      .addCase(loadTopCoins.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Unknown error";
      })
      .addCase(loadCoinPrices.pending, (state, action) => {
        state.detailsById[action.meta.arg] = {
          status: "loading",
        };
      })
      .addCase(loadCoinPrices.fulfilled, (state, action) => {
        state.detailsById[action.payload.coinId] = {
          status: "succeeded",
          data: action.payload.data,
        };
      })
      .addCase(loadCoinPrices.rejected, (state, action) => {
        state.detailsById[action.meta.arg] = {
          status: "failed",
          error: action.error.message ?? "Unknown error",
        };
      });
  },
});

export const { setCoins } = coinsSlice.actions;
export default coinsSlice.reducer;
