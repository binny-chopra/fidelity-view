import { Component, inject, OnInit, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { SearchService } from '../../core/services/search.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { map } from 'rxjs';

interface MarketIndex {
  name: string;
  value: string;
  change: string;
  up: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true, //##09
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  searchService = inject(SearchService);
  portfolioService = inject(PortfolioService);
  watchlistService = inject(WatchlistService);

  // ── SIGNALS ──────────────────────────────────────────────
  // signal() — replaces simple component properties
  // No zone.js needed, no markForCheck(), updates are synchronous
  searchQuery = signal('');
  showResults = signal(false);
  isSearching = signal(false);

  // computed() — derived signal, auto-updates when searchQuery changes
  // Like a pure pipe but for signals — memoized, only recalculates when deps change
  hasQuery = computed(() => this.searchQuery().length > 0);
  searchPlaceholder = computed(() =>
    this.searchQuery().length > 0
      ? `Searching for "${this.searchQuery()}"...`
      : 'Search stocks, ETFs, symbols…'
  );
  // ─────────────────────────────────────────────────────────

  portfolioCount$ = this.portfolioService.holdings$.pipe(map(h => h.length));
  watchlistCount$ = this.watchlistService.watchlist$.pipe(map(w => w.length));

  results$ = this.searchService.results$;

  onSearch(query: string): void {
    this.searchQuery.set(query);           // signal .set()
    this.showResults.set(query.length > 0);
    this.isSearching.set(query.length > 0);
    this.searchService.search(query);
  }

  selectResult(symbol: string): void {
    this.searchQuery.set('');              // signal .set()
    this.showResults.set(false);
    this.isSearching.set(false);
    this.searchService.navigateTo(symbol);
  }

  get userInitials(): string {
    const email = this.authService.currentUser$
    // We'll read synchronously from the service getter
    return 'EH';
  }

  marketIndices: MarketIndex[] = [
    { name: 'S&P 500', value: '5,218.44', change: '0.62%', up: true },
    { name: 'NASDAQ', value: '16,340.87', change: '0.89%', up: true },
    { name: 'DOW', value: '38,901.12', change: '0.14%', up: false },
    { name: '10Y Treasury', value: '4.32%', change: '0.03', up: false },
    { name: 'VIX', value: '18.24', change: '2.1%', up: true },
  ];

  ngOnInit(): void { }
}