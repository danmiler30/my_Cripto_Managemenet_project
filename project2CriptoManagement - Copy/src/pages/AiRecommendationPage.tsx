import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { loadTopCoins } from "../features/coins/coinsSlice";
import { fetchCoinAiPayload } from "../api/coinGeckoApi";
import { requestAiRecommendation } from "../api/openAiApi";
import type { AiCoinPayload, AiRecommendation } from "../types/coin";

function buildFallbackRecommendation(payload: AiCoinPayload): AiRecommendation {
  const trendScore =
    payload.price_change_percentage_30d_in_currency * 0.5 +
    payload.price_change_percentage_60d_in_currency * 0.3 +
    payload.price_change_percentage_200d_in_currency * 0.2;

  const liquidityRatio = payload.market_cap_usd > 0 ? payload.volume_24h_usd / payload.market_cap_usd : 0;
  const liquidityScore = liquidityRatio >= 0.03 ? 1 : liquidityRatio >= 0.01 ? 0 : -1;
  const score = trendScore + liquidityScore;
  const decision: AiRecommendation["decision"] = score >= 0 ? "BUY" : "DO_NOT_BUY";

  const reason =
    decision === "BUY"
      ? `Momentum is positive (weighted trend ${trendScore.toFixed(2)}%) and liquidity looks ${
          liquidityScore >= 0 ? "healthy" : "moderate"
        }. This indicates stronger recent demand and tradability.`
      : `Momentum is weak (weighted trend ${trendScore.toFixed(2)}%) and liquidity looks ${
          liquidityScore < 0 ? "low" : "mixed"
        }. This increases risk and weakens short-term confidence.`;

  return { decision, reason };
}

function AiRecommendationPage() {
  const dispatch = useAppDispatch();
  const coins = useAppSelector((state) => state.coins.items);
  const coinsStatus = useAppSelector((state) => state.coins.status);
  const selectedIds = useAppSelector((state) => state.selection.selectedIds);

  const [selectedCoinId, setSelectedCoinId] = useState<string>(selectedIds[0] ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recommendation, setRecommendation] = useState<AiRecommendation | null>(null);
  const [source, setSource] = useState<"openai" | "fallback" | null>(null);

  const envApiKey = (import.meta.env.VITE_OPENAI_API_KEY as string | undefined)?.trim() ?? "";

  useEffect(() => {
    if (coinsStatus === "idle") {
      dispatch(loadTopCoins());
    }
  }, [coinsStatus, dispatch]);

  useEffect(() => {
    if (!selectedIds.includes(selectedCoinId)) {
      setSelectedCoinId(selectedIds[0] ?? "");
    }
  }, [selectedCoinId, selectedIds]);

  const selectedCoins = useMemo(() => {
    return selectedIds
      .map((id) => coins.find((coin) => coin.id === id))
      .filter((coin): coin is NonNullable<typeof coin> => Boolean(coin));
  }, [coins, selectedIds]);

  const handleAnalyze = async () => {
    if (!selectedCoinId) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const aiPayload = await fetchCoinAiPayload(selectedCoinId);

      if (envApiKey) {
        try {
          const aiResult = await requestAiRecommendation(aiPayload, envApiKey);
          setRecommendation(aiResult);
          setSource("openai");
          return;
        } catch {
          // If OpenAI is temporarily unavailable, we still return a recommendation.
          const fallback = buildFallbackRecommendation(aiPayload);
          setRecommendation(fallback);
          setSource("fallback");
          setError("OpenAI is currently unavailable. Showing automatic market-based recommendation.");
          return;
        }
      }

      const fallback = buildFallbackRecommendation(aiPayload);
      setRecommendation(fallback);
      setSource("fallback");
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2 className="page-title">AI Recommendation</h2>
      <p className="panel-note">Only selected coins are available for AI analysis.</p>

      {!selectedCoins.length && <p>Select coins in Home first, then come back here.</p>}

      {!!selectedCoins.length && (
        <>
          <div className="radio-list ai-radio">
            {selectedCoins.map((coin) => (
              <label key={coin.id} className="radio-item">
                <input
                  type="radio"
                  name="ai-selected-coin"
                  value={coin.id}
                  checked={selectedCoinId === coin.id}
                  onChange={() => setSelectedCoinId(coin.id)}
                />
                <span>
                  {coin.name} ({coin.symbol.toUpperCase()})
                </span>
              </label>
            ))}
          </div>

          <button type="button" className="primary-btn" onClick={handleAnalyze} disabled={loading}>
            {loading ? "Analyzing..." : "Get Recommendation"}
          </button>
        </>
      )}

      {error && <p>{error}</p>}

      {recommendation && (
        <div className="ai-result-box">
          <div className="ai-result-head">
            <h3>Recommendation</h3>
            <span
              className={`ai-decision-badge ${
                recommendation.decision === "BUY" ? "ai-decision-buy" : "ai-decision-no-buy"
              }`}
            >
              {recommendation.decision === "BUY" ? "Buy" : "Do Not Buy"}
            </span>
          </div>

          <p className="ai-source-pill">Source: {source === "openai" ? "OpenAI" : "Automatic market model"}</p>

          <div className="ai-reason-box">
            <p>{recommendation.reason}</p>
          </div>
        </div>
      )}
    </section>
  );
}

export default AiRecommendationPage;
