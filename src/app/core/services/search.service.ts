import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, Observable } from 'rxjs';
import {
    debounceTime, distinctUntilChanged,
    switchMap, catchError, of, filter
} from 'rxjs';
import { FinnhubService } from './finnhub.service';
import { StockSearchResult } from '../models/stock.model';

@Injectable({ providedIn: 'root' })
export class SearchService {
    private finnhub = inject(FinnhubService);
    private router = inject(Router);

    // Subject acts as the event bus for search input
    private searchSubject = new Subject<string>();

    // The full RxJS typeahead pipeline:
    // 1. debounceTime  — wait 300ms after user stops typing
    // 2. distinctUntilChanged — skip if same value as before
    // 3. filter        — skip empty queries
    // 4. switchMap     — cancel previous HTTP call if new keystroke arrives
    results$: Observable<StockSearchResult[]> = this.searchSubject.pipe(
        debounceTime(300), //##17a
        distinctUntilChanged(), //##17b
        filter(q => q.trim().length > 0),
        switchMap(q => //##17c
            this.finnhub.searchSymbol(q).pipe(
                catchError(() => of({ count: 0, result: [] }))
            )
        ),
        // Slice to top 6 results
        switchMap(response =>
            of(response.result?.slice(0, 6) ?? [])
        )
    );

    search(query: string): void {
        this.searchSubject.next(query);
    }

    clear(): void {
        this.searchSubject.next('');
    }

    navigateTo(symbol: string): void {
        this.router.navigate(['/dashboard/stock', symbol]);
    }
}