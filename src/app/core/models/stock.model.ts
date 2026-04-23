export interface Stock {
    symbol: string;
    companyName: string;
    shares: number;
    avgCost: number;
}

export interface StockQuote {
    c: number;   // current price
    d: number;   // change
    dp: number;  // percent change
    h: number;   // high
    l: number;   // low
    o: number;   // open
    pc: number;  // previous close
}

export interface StockSearchResult {
    description: string;
    displaySymbol: string;
    symbol: string;
    type: string;
}

export interface StockSearchResponse {
    count: number;
    result: StockSearchResult[];
}

// Merged model used in the portfolio table
export interface PortfolioHolding extends Stock {
    quote: StockQuote | null;
    marketValue: number;
    gainLoss: number;
    gainLossPct: number;
    isLoading: boolean;
}

export interface CompanyProfile {
    name: string;
    ticker: string;
    exchange: string;
    ipo: string;
    marketCapitalization: number;
    shareOutstanding: number;
    logo: string;
    phone: string;
    weburl: string;
    finnhubIndustry: string;
    country: string;
    currency: string;
}