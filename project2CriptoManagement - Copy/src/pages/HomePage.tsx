import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { loadTopCoins } from "../features/coins/coinsSlice";
import { addCoin, removeCoin, replaceCoin } from "../features/selection/selectionSlice";
import CoinCard from "../components/coins/CoinCard";
import SelectionLimitDialog from "../components/coins/SelectionLimitDialog";

function HomePage() {
  const dispatch = useAppDispatch();

  const coins = useAppSelector((state) => state.coins.items);
  const coinsStatus = useAppSelector((state) => state.coins.status);
  const lastFetched = useAppSelector((state) => state.coins.lastFetched);
  const searchTerm = useAppSelector((state) => state.ui.searchTerm);
  const selectedIds = useAppSelector((state) => state.selection.selectedIds);

  const [pendingCoinId, setPendingCoinId] = useState<string | null>(null);
  const [replaceId, setReplaceId] = useState<string>("");

  useEffect(() => {
    const isStale = !lastFetched || Date.now() - lastFetched > 120000;
    if (coinsStatus === "idle" || isStale) {
      dispatch(loadTopCoins());
    }
  }, [coinsStatus, dispatch, lastFetched]);

  const filteredCoins = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) {
      return coins;
    }

    // Filtering is done only on the local array, without any extra API call.
    return coins.filter((coin) => {
      return coin.name.toLowerCase().includes(term) || coin.symbol.toLowerCase().includes(term);
    });
  }, [coins, searchTerm]);

  const selectedCoins = useMemo(() => {
    return selectedIds
      .map((id) => coins.find((coin) => coin.id === id))
      .filter((coin): coin is NonNullable<typeof coin> => Boolean(coin));
  }, [coins, selectedIds]);

  const handleToggle = (coinId: string, nextChecked: boolean) => {
    if (!nextChecked) {
      dispatch(removeCoin(coinId));
      return;
    }

    if (selectedIds.length < 5) {
      dispatch(addCoin(coinId));
      return;
    }

    setPendingCoinId(coinId);
    setReplaceId(selectedIds[0] ?? "");
  };

  const closeDialog = () => {
    setPendingCoinId(null);
    setReplaceId("");
  };

  const confirmReplace = () => {
    if (!pendingCoinId || !replaceId) {
      return;
    }

    dispatch(replaceCoin({ removeId: replaceId, addId: pendingCoinId }));
    closeDialog();
  };

  return (
    <section>
      <h2 className="page-title">Top 100 Popular Coins</h2>

      {coinsStatus === "loading" && <p>Loading coins list...</p>}
      {coinsStatus === "failed" && <p>Failed to load coins. Please try again.</p>}

      <div className="coins-grid">
        {filteredCoins.map((coin) => (
          <CoinCard
            key={coin.id}
            coin={coin}
            selected={selectedIds.includes(coin.id)}
            onToggle={handleToggle}
          />
        ))}
      </div>

      <SelectionLimitDialog
        isOpen={Boolean(pendingCoinId)}
        selectedCoins={selectedCoins}
        replaceId={replaceId}
        onReplaceIdChange={setReplaceId}
        onCancel={closeDialog}
        onConfirm={confirmReplace}
      />
    </section>
  );
}

export default HomePage;
