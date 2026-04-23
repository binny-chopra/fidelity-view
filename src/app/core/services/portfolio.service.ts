import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, combineLatest, forkJoin, interval, of, Observable } from 'rxjs';
import { switchMap, map, catchError, startWith } from 'rxjs/operators';
import { FinnhubService } from './finnhub.service';
import { Stock, StockQuote } from '../models/stock.model';

@Injectable({ providedIn: 'root' })
export class PortfolioService {
    private finnhub = inject(FinnhubService);

    private holdingsSubject = new BehaviorSubject<Stock[]>([
        { symbol: 'AAPL', companyName: 'Apple Inc.', shares: 50, avgCost: 165 },
        { symbol: 'MSFT', companyName: 'Microsoft Corp.', shares: 30, avgCost: 340 },
        { symbol: 'GOOGL', companyName: 'Alphabet Inc.', shares: 40, avgCost: 125 },
        { symbol: 'JPM', companyName: 'JPMorgan Chase', shares: 25, avgCost: 175 },
        { symbol: 'BAC', companyName: 'Bank of America', shares: 200, avgCost: 35 },
        { symbol: 'GS', companyName: 'Goldman Sachs', shares: 10, avgCost: 420 },
        { symbol: 'TSLA', companyName: 'Tesla Inc.', shares: 15, avgCost: 240 },
        { symbol: 'AMZN', companyName: 'Amazon.com Inc.', shares: 20, avgCost: 135 },
        { symbol: 'NVDA', companyName: 'NVIDIA Corp.', shares: 12, avgCost: 410 },
        { symbol: 'META', companyName: 'Meta Platforms Inc.', shares: 18, avgCost: 290 },
        { symbol: 'NFLX', companyName: 'Netflix Inc.', shares: 8, avgCost: 380 },
        { symbol: 'DIS', companyName: 'Walt Disney Co.', shares: 60, avgCost: 95 },
        { symbol: 'V', companyName: 'Visa Inc.', shares: 22, avgCost: 210 },
        { symbol: 'MA', companyName: 'Mastercard Inc.', shares: 18, avgCost: 320 },
        { symbol: 'ADBE', companyName: 'Adobe Inc.', shares: 10, avgCost: 500 },
        { symbol: 'INTC', companyName: 'Intel Corp.', shares: 100, avgCost: 45 },
        { symbol: 'CSCO', companyName: 'Cisco Systems Inc.', shares: 80, avgCost: 52 }
    ]);

    holdings$ = this.holdingsSubject.asObservable();

    // refresh trigger (immediate + every 30s)
    private refresh$ = interval(30000).pipe(startWith(0));

    portfolio$ = combineLatest([
        this.holdings$,
        this.refresh$.pipe(startWith(0))
    ]).pipe(
        switchMap(([holdings]) => {
            if (!holdings.length) return of([]);

            return combineLatest(
                holdings.map(h =>
                    this.finnhub.getQuote(h.symbol).pipe(
                        catchError(() =>
                            of({
                                c: 0, d: 0, dp: 0, h: 0, l: 0, o: 0, pc: 0
                            })
                        )
                    )
                )
            ).pipe(
                map(quotes =>
                    holdings.map((stock, i) => {
                        const quote = quotes[i];

                        const marketValue = quote.c * stock.shares;
                        const costBasis = stock.avgCost * stock.shares;
                        const gainLoss = marketValue - costBasis;

                        return {
                            ...stock,
                            quote,
                            marketValue,
                            gainLoss,
                            gainLossPct: costBasis > 0 ? (gainLoss / costBasis) * 100 : 0,
                            isLoading: false
                        };
                    })
                )
            );
        })
    );

    addHolding(stock: Stock): void {
        const current = this.holdingsSubject.value;

        if (!current.find(h => h.symbol === stock.symbol.toUpperCase())) {
            this.holdingsSubject.next([
                ...current,
                { ...stock, symbol: stock.symbol.toUpperCase() }
            ]);
        }
    }

    removeHolding(symbol: string): void {
        this.holdingsSubject.next(
            this.holdingsSubject.value.filter(h => h.symbol !== symbol)
        );
    }

    private fetchAllQuotes(): Observable<Record<string, StockQuote>> {
        const holdings = this.holdingsSubject.value;
        if (!holdings.length) return of({});

        const quoteRequests: Record<string, Observable<StockQuote>> = {};

        // Stagger each request by 200ms to stay under 60 req/min
        holdings.forEach((h, index) => {
            quoteRequests[h.symbol] = this.finnhub.getQuote(h.symbol, index * 200).pipe(
                catchError(() => of({ c: 0, d: 0, dp: 0, h: 0, l: 0, o: 0, pc: 0 }))
            );
        });

        return forkJoin(quoteRequests);
    }
}