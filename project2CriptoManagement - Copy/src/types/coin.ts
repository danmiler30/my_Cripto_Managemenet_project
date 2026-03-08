export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
}

export interface CoinInfoPrices {
  usd: number;
  eur: number;
  ils: number;
}

export interface CoinDetailCache {
  prices: CoinInfoPrices;
  updatedAt: number;
}

export interface AiCoinPayload {
  name: string;
  current_price_usd: number;
  market_cap_usd: number;
  volume_24h_usd: number;
  price_change_percentage_30d_in_currency: number;
  price_change_percentage_60d_in_currency: number;
  price_change_percentage_200d_in_currency: number;
}

export interface AiRecommendation {
  decision: "BUY" | "DO_NOT_BUY";
  reason: string;
}
