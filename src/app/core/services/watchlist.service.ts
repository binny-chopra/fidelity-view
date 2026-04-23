import { Injectable, inject } from '@angular/core';
import {
    BehaviorSubject, Observable, Subject,
    interval, switchMap, startWith,
    mergeMap, concatMap, exhaustMap,
    forkJoin, catchError, of, map,
    takeUntil, tap,
    take,
    timer
} from 'rxjs';
import { FinnhubService } from './finnhub.service';
import { NotificationService } from './notification.service';
import { StockQuote } from '../models/stock.model';

export interface WatchlistItem {
    symbol: string;
    companyName: string;
    quote: StockQuote | null;
    isLoading: boolean;
    alertPrice: number | null;
}

@Injectable({ providedIn: 'root' })
export class WatchlistService {
    private finnhub = inject(FinnhubService);
    private notifService = inject(NotificationService);

    private itemsSubject = new BehaviorSubject<WatchlistItem[]>([
        { symbol: 'NVDA', companyName: 'Nvidia Corp.', quote: null, isLoading: true, alertPrice: 900 },
        { symbol: 'AMZN', companyName: 'Amazon.com', quote: null, isLoading: true, alertPrice: 200 },
        { symbol: 'TSLA', companyName: 'Tesla Inc.', quote: null, isLoading: true, alertPrice: 300 },
        { symbol: 'META', companyName: 'Meta Platforms', quote: null, isLoading: true, alertPrice: null },
    ]);

    watchlist$ = this.itemsSubject.asObservable();

    // isWatched$ — derived observable, avoids components reaching into array
    isWatched$(symbol: string): Observable<boolean> {
        return this.watchlist$.pipe(
            map(items => items.some(i => i.symbol === symbol))
        );
    }

    get count(): number { return this.itemsSubject.value.length; }

    // ── exhaustMap: ignores refresh clicks while a request is in-flight
    // Use case: user clicks "Refresh" rapidly — only first click fires
    private refreshTrigger = new Subject<void>();
    private stopRefresh$ = new Subject<void>();

    refreshAll$: Observable<void> = this.refreshTrigger.pipe(
        exhaustMap(() => this.fetchAllQuotes()),  // exhaustMap demo
        tap(quotesMap => this.applyQuotes(quotesMap)),
        map(() => void 0)
    );

    constructor() {
        // Delay watchlist init by 4s — after portfolio and news have loaded
        timer(4000).pipe(
            switchMap(() => this.fetchAllQuotes()),
            takeUntil(this.stopRefresh$)
        ).subscribe(quotesMap => {
            this.applyQuotes(quotesMap);
            this.checkAlerts(quotesMap);
        });

        // Then refresh every 2 minutes
        interval(120000).pipe(
            switchMap(() => this.fetchAllQuotes()),
            takeUntil(this.stopRefresh$)
        ).subscribe(quotesMap => {
            this.applyQuotes(quotesMap);
            this.checkAlerts(quotesMap);
        });

        this.refreshAll$.subscribe();
    }

    triggerRefresh(): void {
        this.refreshTrigger.next();
    }

    add(symbol: string, companyName: string): void {
        const current = this.itemsSubject.value;
        if (current.find(i => i.symbol === symbol)) return;

        const newItem: WatchlistItem = {
            symbol, companyName, quote: null, isLoading: true, alertPrice: null
        };
        this.itemsSubject.next([...current, newItem]);

        // concatMap — if multiple adds queued, fetch them one at a time IN ORDER
        // Prevents race conditions when rapidly adding multiple stocks
        this.finnhub.getQuote(symbol).pipe(
            catchError(() => of(null))
        ).subscribe(quote => {
            this.updateQuote(symbol, quote);
            this.notifService.push(`${symbol} added to watchlist`, 'success');
        });
    }

    remove(symbol: string): void {
        this.itemsSubject.next(
            this.itemsSubject.value.filter(i => i.symbol !== symbol)
        );
        this.notifService.push(`${symbol} removed from watchlist`, 'info');
    }

    setAlert(symbol: string, price: number): void {
        const updated = this.itemsSubject.value.map(i =>
            i.symbol === symbol ? { ...i, alertPrice: price } : i
        );
        this.itemsSubject.next(updated);
        this.notifService.push(`Alert set for ${symbol} at $${price}`, 'info');
    }

    // mergeMap demo — fetch all quotes concurrently (no ordering guarantee)
    // Unlike concatMap (sequential) or switchMap (cancels previous)
    // mergeMap fires all and handles responses as they arrive
    // private fetchAllQuotes(): Observable<Record<string, StockQuote>> {
    //     const items = this.itemsSubject.value;
    //     if (!items.length) return of({});

    //     const requests: Record<string, Observable<StockQuote>> = {};
    //     items.forEach(item => {
    //         requests[item.symbol] = this.finnhub.getQuote(item.symbol).pipe(
    //             catchError(() => of({ c: 0, d: 0, dp: 0, h: 0, l: 0, o: 0, pc: 0 }))
    //         );
    //     });
    //     return forkJoin(requests);
    // }

    private fetchAllQuotes(): Observable<Record<string, StockQuote>> {
        const items = this.itemsSubject.value;
        if (!items.length) return of({});

        const requests: Record<string, Observable<StockQuote>> = {};

        // Offset by 200ms * index + 1400ms to start AFTER portfolio finishes
        // Portfolio has 6 items × 200ms = 1200ms, so watchlist starts at 1400ms
        items.forEach((item, index) => {
            requests[item.symbol] = this.finnhub.getQuote(item.symbol, 1400 + index * 200).pipe(
                catchError(() => of({ c: 0, d: 0, dp: 0, h: 0, l: 0, o: 0, pc: 0 }))
            );
        });

        return forkJoin(requests);
    }

    private applyQuotes(quotesMap: Record<string, StockQuote>): void {
        const updated = this.itemsSubject.value.map(item => ({
            ...item,
            quote: quotesMap[item.symbol] ?? item.quote,
            isLoading: false
        }));
        this.itemsSubject.next(updated);
    }

    private checkAlerts(quotesMap: Record<string, StockQuote>): void {
        this.itemsSubject.value.forEach(item => {
            if (!item.alertPrice || !quotesMap[item.symbol]) return;
            const price = quotesMap[item.symbol].c;
            if (price >= item.alertPrice) {
                this.notifService.push(
                    `🚨 ${item.symbol} hit your alert: $${price.toFixed(2)}`, 'warning'
                );
            }
        });
    }

    private updateQuote(symbol: string, quote: StockQuote | null): void {
        const updated = this.itemsSubject.value.map(i =>
            i.symbol === symbol ? { ...i, quote, isLoading: false } : i
        );
        this.itemsSubject.next(updated);
    }
}