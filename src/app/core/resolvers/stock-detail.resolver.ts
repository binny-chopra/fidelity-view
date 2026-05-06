import { inject } from '@angular/core';
import { ResolveFn, ActivatedRouteSnapshot } from '@angular/router';
import { forkJoin, catchError, of } from 'rxjs';
import { FinnhubService } from '../services/finnhub.service';
import { CompanyProfile, StockQuote } from '../models/stock.model';

export interface StockDetailData {
    profile: CompanyProfile | null;
    quote: StockQuote | null;
}

// ResolveFn — prefetches data BEFORE component activates
// Component receives fully loaded data, no loading state needed for initial render
export const stockDetailResolver: ResolveFn<StockDetailData> = (
    route: ActivatedRouteSnapshot
) => {
    const finnhub = inject(FinnhubService);
    const symbol = route.paramMap.get('symbol') ?? '';

    // forkJoin — fetch profile + quote simultaneously
    return forkJoin({
        profile: finnhub.getCompanyProfile(symbol).pipe(catchError(() => of(null))),
        quote: finnhub.getQuote(symbol).pipe(catchError(() => of(null)))
    }); //##13b
};