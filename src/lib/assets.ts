// Curated list of assets on XM: forex majors/crosses, gold, oil, indices, crypto.
export type AssetDef = {
  symbol: string;    // Twelve Data symbol
  display: string;
  category: "forex" | "metals" | "energy" | "indices" | "crypto";
};

export const ASSET_CATALOG: AssetDef[] = [
  { symbol: "EUR/USD", display: "EUR / USD", category: "forex" },
  { symbol: "GBP/USD", display: "GBP / USD", category: "forex" },
  { symbol: "USD/JPY", display: "USD / JPY", category: "forex" },
  { symbol: "USD/CHF", display: "USD / CHF", category: "forex" },
  { symbol: "AUD/USD", display: "AUD / USD", category: "forex" },
  { symbol: "USD/CAD", display: "USD / CAD", category: "forex" },
  { symbol: "NZD/USD", display: "NZD / USD", category: "forex" },
  { symbol: "EUR/GBP", display: "EUR / GBP", category: "forex" },
  { symbol: "EUR/JPY", display: "EUR / JPY", category: "forex" },
  { symbol: "GBP/JPY", display: "GBP / JPY", category: "forex" },
  { symbol: "XAU/USD", display: "GOLD (XAU/USD)", category: "metals" },
  { symbol: "XAG/USD", display: "SILVER (XAG/USD)", category: "metals" },
  { symbol: "WTI/USD", display: "OIL (WTI)", category: "energy" },
  { symbol: "BRENT/USD", display: "OIL (Brent)", category: "energy" },
  { symbol: "SPX", display: "S&P 500", category: "indices" },
  { symbol: "NDX", display: "Nasdaq 100", category: "indices" },
  { symbol: "DJI", display: "Dow Jones", category: "indices" },
  { symbol: "BTC/USD", display: "Bitcoin", category: "crypto" },
  { symbol: "ETH/USD", display: "Ethereum", category: "crypto" },
];

export const DEFAULT_WATCHLIST = ["EUR/USD", "GBP/USD", "XAU/USD", "WTI/USD", "BTC/USD"];