export async function fetchRealtimeUsdBySymbols(symbols: string[]): Promise<Record<string, number>> {
  if (symbols.length === 0) {
    return {};
  }

  const joined = symbols.map((symbol) => symbol.toUpperCase()).join(",");
  const url = `https://min-api.cryptocompare.com/data/pricemulti?tsyms=usd&fsyms=${joined}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to load realtime prices");
  }

  const data = (await response.json()) as Record<string, { USD?: number }>;
  const normalized: Record<string, number> = {};

  Object.entries(data).forEach(([symbol, value]) => {
    normalized[symbol.toUpperCase()] = value.USD ?? 0;
  });

  return normalized;
}
