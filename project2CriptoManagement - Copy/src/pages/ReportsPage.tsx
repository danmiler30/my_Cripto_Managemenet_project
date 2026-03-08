import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { loadTopCoins } from "../features/coins/coinsSlice";
import { fetchRealtimeUsdBySymbols } from "../api/cryptoCompareApi";

type ReportPoint = {
  time: string;
} & Record<string, number | string>;

const lineColors = ["#e76f51", "#2a9d8f", "#f4a261", "#264653", "#16a34a"];

function ReportsPage() {
  const dispatch = useAppDispatch();

  const selectedIds = useAppSelector((state) => state.selection.selectedIds);
  const coins = useAppSelector((state) => state.coins.items);
  const coinsStatus = useAppSelector((state) => state.coins.status);

  const [points, setPoints] = useState<ReportPoint[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (coinsStatus === "idle") {
      dispatch(loadTopCoins());
    }
  }, [coinsStatus, dispatch]);

  const selectedSymbols = useMemo(() => {
    return selectedIds
      .map((id) => coins.find((coin) => coin.id === id)?.symbol.toUpperCase())
      .filter((symbol): symbol is string => Boolean(symbol));
  }, [coins, selectedIds]);

  const symbolsKey = selectedSymbols.join(",");

  useEffect(() => {
    if (!symbolsKey) {
      setPoints([]);
      return;
    }

    let active = true;

    const tick = async () => {
      try {
        const pricesBySymbol = await fetchRealtimeUsdBySymbols(selectedSymbols);
        if (!active) {
          return;
        }

        const row: ReportPoint = {
          time: new Date().toLocaleTimeString("en-US", { hour12: false }),
        };

        selectedSymbols.forEach((symbol) => {
          row[symbol] = pricesBySymbol[symbol] ?? 0;
        });

        // Keep a short moving window so the chart stays readable.
        setPoints((current) => [...current.slice(-24), row]);
        setError(null);
      } catch (requestError) {
        if (!active) {
          return;
        }

        const message = requestError instanceof Error ? requestError.message : "Unknown error";
        setError(message);
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 1000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [selectedSymbols, symbolsKey]);

  return (
    <section>
      <h2 className="page-title">Live Reports (USD)</h2>

      {!selectedSymbols.length && (
        <p>Select up to 5 coins in Home to see a live report here.</p>
      )}

      {error && <p>Realtime request error: {error}</p>}

      {!!selectedSymbols.length && (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={420}>
            <LineChart data={points}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d0d7de" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              {selectedSymbols.map((symbol, index) => (
                <Line
                  key={symbol}
                  type="monotone"
                  dataKey={symbol}
                  stroke={lineColors[index % lineColors.length]}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default ReportsPage;
