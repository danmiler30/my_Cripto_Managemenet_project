import type { AiCoinPayload, CoinInfoPrices, CoinMarket } from "../types/coin";

const COINGECKO_BASE = "https://api.coingecko.com/api/v3";

export async function fetchTopCoins(): Promise<CoinMarket[]> {
  const response = await fetch(
    `${COINGECKO_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false`,
  );

  if (!response.ok) {
    throw new Error("Failed to load coins list");
  }

  const data = (await response.json()) as CoinMarket[];
  return data;
}

export async function fetchCoinPrices(coinId: string): Promise<CoinInfoPrices> {
  const response = await fetch(`${COINGECKO_BASE}/coins/${coinId}`);

  if (!response.ok) {
    throw new Error(`Failed to load details for ${coinId}`);
  }

  const data = (await response.json()) as {
    market_data?: {
      current_price?: {
        usd?: number;
        eur?: number;
        ils?: number;
      };
    };
  };

  const prices = data.market_data?.current_price;
  return {
    usd: prices?.usd ?? 0,
    eur: prices?.eur ?? 0,
    ils: prices?.ils ?? 0,
  };
}

export async function fetchCoinAiPayload(coinId: string): Promise<AiCoinPayload> {
  const response = await fetch(
    `${COINGECKO_BASE}/coins/${coinId}?market_data=true&localization=false&tickers=false&community_data=false&developer_data=false&sparkline=false`,
  );

  if (!response.ok) {
    throw new Error(`Failed to load AI data for ${coinId}`);
  }

  const data = (await response.json()) as {
    name?: string;
    market_data?: {
      current_price?: { usd?: number };
      market_cap?: { usd?: number };
      total_volume?: { usd?: number };
      price_change_percentage_30d_in_currency?: { usd?: number };
      price_change_percentage_60d_in_currency?: { usd?: number };
      price_change_percentage_200d_in_currency?: { usd?: number };
    };
  };

  const market = data.market_data;

  return {
    name: data.name ?? coinId,
    current_price_usd: market?.current_price?.usd ?? 0,
    market_cap_usd: market?.market_cap?.usd ?? 0,
    volume_24h_usd: market?.total_volume?.usd ?? 0,
    price_change_percentage_30d_in_currency: market?.price_change_percentage_30d_in_currency?.usd ?? 0,
    price_change_percentage_60d_in_currency: market?.price_change_percentage_60d_in_currency?.usd ?? 0,
    price_change_percentage_200d_in_currency: market?.price_change_percentage_200d_in_currency?.usd ?? 0,
  };
}
