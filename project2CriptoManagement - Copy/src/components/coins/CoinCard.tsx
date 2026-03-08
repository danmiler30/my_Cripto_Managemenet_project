import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { loadCoinPrices } from "../../features/coins/coinsSlice";
import type { CoinMarket } from "../../types/coin";

interface CoinCardProps {
  coin: CoinMarket;
  selected: boolean;
  onToggle: (coinId: string, nextChecked: boolean) => void;
}

function CoinCard({ coin, selected, onToggle }: CoinCardProps) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);

  const detailState = useAppSelector((state) => state.coins.detailsById[coin.id]);

  const handleInfoClick = () => {
    const nextOpen = !open;
    setOpen(nextOpen);

    // Fetch details only when we open the panel and there is no fresh cached data.
    if (nextOpen) {
      const cacheAge = detailState?.data ? Date.now() - detailState.data.updatedAt : Number.POSITIVE_INFINITY;
      if (!detailState?.data || cacheAge > 120000) {
        dispatch(loadCoinPrices(coin.id));
      }
    }
  };

  return (
    <article className="coin-card">
      <div className="coin-header-row">
        <img src={coin.image} alt={`${coin.name} logo`} className="coin-logo" />
        <div>
          <h3>{coin.symbol.toUpperCase()}</h3>
          <p>{coin.name}</p>
        </div>
      </div>

      <button type="button" className="info-btn" onClick={handleInfoClick}>
        Info More
      </button>

      {open && (
        <div className="info-panel">
          {detailState?.status === "loading" && <p>Loading prices...</p>}
          {detailState?.status === "failed" && <p>Could not load coin details.</p>}
          {detailState?.status === "succeeded" && detailState.data && (
            <ul>
              <li>$ {detailState.data.prices.usd.toLocaleString("en-US")}</li>
              <li>EUR {detailState.data.prices.eur.toLocaleString("en-US")}</li>
              <li>ILS {detailState.data.prices.ils.toLocaleString("en-US")}</li>
            </ul>
          )}
        </div>
      )}

      <label className="switch-line">
        <span>Select Coin</span>
        <span className="switch-control">
          <input
            className="switch-input"
            type="checkbox"
            checked={selected}
            onChange={(event) => onToggle(coin.id, event.target.checked)}
            aria-label={`Select ${coin.name}`}
          />
          <span className="switch-slider" aria-hidden="true" />
        </span>
      </label>
    </article>
  );
}

export default CoinCard;
