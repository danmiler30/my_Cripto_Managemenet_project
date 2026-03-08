import type { CoinMarket } from "../../types/coin";

interface SelectionLimitDialogProps {
  isOpen: boolean;
  selectedCoins: CoinMarket[];
  replaceId: string;
  onReplaceIdChange: (id: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

function SelectionLimitDialog({
  isOpen,
  selectedCoins,
  replaceId,
  onReplaceIdChange,
  onCancel,
  onConfirm,
}: SelectionLimitDialogProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="dialog-backdrop" role="presentation">
      <div className="dialog-card" role="dialog" aria-modal="true" aria-label="Replace selected coin">
        <h3>Selection Limit Reached</h3>
        <p>You can select up to 5 coins. Choose one coin to remove, then confirm.</p>

        <div className="radio-list">
          {selectedCoins.map((coin) => (
            <label key={coin.id} className="radio-item">
              <input
                type="radio"
                name="replace-coin"
                value={coin.id}
                checked={replaceId === coin.id}
                onChange={() => onReplaceIdChange(coin.id)}
              />
              <span>
                {coin.name} ({coin.symbol.toUpperCase()})
              </span>
            </label>
          ))}
        </div>

        <div className="dialog-actions">
          <button type="button" className="ghost-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="primary-btn" onClick={onConfirm} disabled={!replaceId}>
            Replace Coin
          </button>
        </div>
      </div>
    </div>
  );
}

export default SelectionLimitDialog;
