import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, shareReplay, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StockQuote, StockSearchResponse } from '../models/stock.model';

@Injectable({ providedIn: 'root' })
export class FinnhubService {
    private http = inject(HttpClient);
    private base = environment.finnhubBaseUrl;
    private token = environment.finnhubToken;

    // Cache company profiles — shareReplay(1) means
    // navigating back won't trigger a new HTTP call
    private profileCache = new Map<string, Observable<any>>();

    private params(extra: Record<string, string> = {}): HttpParams {
        let p = new HttpParams().set('token', this.token);
        Object.entries(extra).forEach(([k, v]) => (p = p.set(k, v)));
        return p;
    }

    getQuote(symbol: string): Observable<StockQuote> {
        return this.http.get<StockQuote>(`${this.base}/quote`, {
            params: this.params({ symbol })
        });
    }

    searchSymbol(query: string): Observable<StockSearchResponse> {
        return this.http.get<StockSearchResponse>(`${this.base}/search`, {
            params: this.params({ q: query })
        });
    }

    getCompanyProfile(symbol: string): Observable<any> {
        // shareReplay(1) — cache the HTTP call per symbol
        if (!this.profileCache.has(symbol)) {
            const req$ = this.http.get(`${this.base}/stock/profile2`, {
                params: this.params({ symbol })
            }).pipe(
                shareReplay(1),
                catchError(() => of(null))
            );
            this.profileCache.set(symbol, req$);
        }
        return this.profileCache.get(symbol)!;
    }

    getMarketNews(): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/news`, {
            params: this.params({ category: 'general' })
        });
    }

    getCompanyNews(symbol: string): Observable<any[]> {
        const today = new Date();
        const from = new Date(today);
        from.setDate(from.getDate() - 7);

        const format = (d: Date) => d.toISOString().split('T')[0];

        return this.http.get<any[]>(`${this.base}/company-news`, {
            params: this.params({
                symbol,
                from: format(from),
                to: format(today)
            })
        });
    }
}