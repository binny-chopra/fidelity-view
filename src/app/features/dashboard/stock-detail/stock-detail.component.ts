import {
    Component, inject, OnInit, OnDestroy,
    ViewChild, ElementRef, ViewContainerRef,
    ChangeDetectionStrategy, ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import {
    Subject, switchMap, takeUntil, combineLatest,
    map, startWith, distinctUntilChanged
} from 'rxjs';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';

import { FinnhubService } from '../../../core/services/finnhub.service';
import { WatchlistService } from '../../../core/services/watchlist.service';
import { StockDetailData } from '../../../core/resolvers/stock-detail.resolver';
import { CardComponent } from '../../../shared/components/card/card.component';
import { StockBadgeComponent } from '../../../shared/components/stock-badge/stock-badge.component';
import { CanComponentDeactivate } from '../../../core/guards/unsaved-changes.guard';
import { CompanyProfile, StockQuote } from '../../../core/models/stock.model';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
    selector: 'app-stock-detail',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule, ReactiveFormsModule, RouterLink,
        MatButtonModule, MatIconModule, MatTooltipModule,
        CardComponent, SkeletonLoaderComponent
    ],
    templateUrl: './stock-detail.component.html',
    styleUrls: ['./stock-detail.component.scss']
})
export class StockDetailComponent implements OnInit, OnDestroy, CanComponentDeactivate {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private finnhub = inject(FinnhubService);
    private watchlistService = inject(WatchlistService);
    private snackBar = inject(MatSnackBar);
    private cdr = inject(ChangeDetectorRef);
    private destroy$ = new Subject<void>();

    // ViewContainerRef — used to dynamically create StockBadgeComponent
    @ViewChild('badgeContainer', { read: ViewContainerRef })
    badgeContainer!: ViewContainerRef;

    profile: CompanyProfile | null = null;
    quote: StockQuote | null = null;
    symbol = '';
    news: any[] = [];
    isWatched = false;

    // CanDeactivate — tracks unsaved notes
    notesControl = new FormControl('');
    private savedNotes = '';

    hasUnsavedChanges(): boolean {
        return this.notesControl.value !== this.savedNotes;
    }

    ngOnInit(): void {
        // paramMap + switchMap — reacts to symbol changes without reloading component
        // e.g. navigating from /stock/AAPL to /stock/MSFT reuses this component
        this.route.paramMap.pipe(
            map(params => params.get('symbol') ?? ''),
            distinctUntilChanged(),
            switchMap(symbol => {
                this.symbol = symbol;

                // Resolver already fetched profile + quote — read from snapshot
                const resolved = this.route.snapshot.data['stockDetail'] as StockDetailData;
                this.profile = resolved?.profile ?? null;
                this.quote = resolved?.quote ?? null;

                // watchLatestFrom — check if already in watchlist
                return this.watchlistService.isWatched$(symbol);
            }),
            takeUntil(this.destroy$)
        ).subscribe(isWatched => {
            this.isWatched = isWatched;
            this.cdr.markForCheck();
            this.loadBadgeDynamically();
            this.loadNews();
        });
    }

    ngAfterViewInit(): void {
        this.loadBadgeDynamically();
    }

    // ViewContainerRef + createComponent — dynamic component instantiation
    // Vijay will likely ask about this — explain it replaces ComponentFactoryResolver (deprecated)
    private loadBadgeDynamically(): void {
        if (!this.badgeContainer || !this.quote) return;

        this.badgeContainer.clear();

        const ref = this.badgeContainer.createComponent(StockBadgeComponent);
        ref.instance.symbol = this.symbol;
        ref.instance.change = this.quote?.dp ?? 0;
        ref.changeDetectorRef.detectChanges();
    }

    private loadNews(): void {
        this.finnhub.getCompanyNews(this.symbol)
            .pipe(takeUntil(this.destroy$))
            .subscribe(news => {
                this.news = news.slice(0, 4);
                this.cdr.markForCheck();
            });
    }

    toggleWatchlist(): void {
        if (this.isWatched) {
            this.watchlistService.remove(this.symbol);
            this.snackBar.open(`${this.symbol} removed from watchlist`, 'OK', { duration: 2000 });
        } else {
            this.watchlistService.add(this.symbol, this.profile?.name ?? this.symbol);
            this.snackBar.open(`${this.symbol} added to watchlist ❤️`, 'OK', { duration: 2000 });
        }
    }

    saveNotes(): void {
        this.savedNotes = this.notesControl.value ?? '';
        this.snackBar.open('Notes saved ✓', '', { duration: 1500 });
    }

    formatMarketCap(val: number): string {
        if (!val) return 'N/A';
        if (val >= 1000) return `$${(val / 1000).toFixed(2)}T`;
        return `$${val.toFixed(2)}B`;
    }

    formatTime(unix: number): string {
        return new Date(unix * 1000).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric'
        });
    }

    goBack(): void {
        this.router.navigate(['/dashboard/portfolio']);
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}