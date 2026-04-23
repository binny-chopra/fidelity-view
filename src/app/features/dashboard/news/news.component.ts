import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { timer, switchMap, map, startWith, catchError, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FinnhubService } from '../../../core/services/finnhub.service';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { ScrollingModule } from '@angular/cdk/scrolling';

export interface NewsArticle {
    id: number;
    headline: string;
    summary: string;
    source: string;
    url: string;
    image: string;
    datetime: number;
}

interface NewsState {
    news: NewsArticle[];
    isLoading: boolean;
    usingFallback: boolean;
}

@Component({
    selector: 'app-news',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CommonModule, AsyncPipe, SkeletonLoaderComponent, ScrollingModule],
    templateUrl: './news.component.html',
    styleUrls: ['./news.component.scss']
})
export class NewsComponent {
    private finnhub = inject(FinnhubService);

    // Single observable stream — async pipe handles OnPush automatically
    // No need for markForCheck() at all
    vm$ = timer(3000).pipe(
        switchMap(() =>
            this.finnhub.getMarketNews().pipe(
                map(data => ({
                    news: (data as NewsArticle[]).slice(0, 12),
                    isLoading: false,
                    usingFallback: false
                } as NewsState)),
                catchError(() => of({
                    news: [] as NewsArticle[],
                    isLoading: false,
                    usingFallback: true
                } as NewsState))
            )
        ),
        startWith({ news: [], isLoading: true, usingFallback: false } as NewsState),
        takeUntilDestroyed()
    );

    getEmoji(source: string): string {
        const map: Record<string, string> = {
            Reuters: '📈', Bloomberg: '🏦', WSJ: '💼',
            CNBC: '📺', FT: '🗞️', MarketWatch: '📊'
        };
        return map[source] ?? '📰';
    }

    formatTime(unix: number): string {
        return new Date(unix * 1000).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    }
}