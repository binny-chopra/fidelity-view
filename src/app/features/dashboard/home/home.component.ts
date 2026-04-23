import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface StatCard {
  label: string; value: string; change: string;
  up: boolean; accent: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {

  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  stats: StatCard[] = [
    { label: 'Portfolio Value', value: '$84,320', change: '+$1,982 today', up: true, accent: '#2563eb' },
    { label: 'Total Return', value: '+18.4%', change: '+$13,120 all time', up: true, accent: '#10b981' },
    { label: 'Watchlist Alerts', value: '3', change: 'Price targets hit', up: true, accent: '#f59e0b' },
    { label: "Day's P&L", value: '+$526', change: '+0.63% vs yesterday', up: true, accent: '#10b981' },
  ];

  quickNav = [
    { icon: '📊', label: 'Portfolio', desc: 'Live holdings with forkJoin, combineLatest, mat-table, OnPush', phase: 2 },
    { icon: '⭐', label: 'Watchlist', desc: 'BehaviorSubject state, exhaustMap, ReplaySubject alerts', phase: 3 },
    { icon: '📰', label: 'Market News', desc: 'Finnhub API, virtual scroll, defer block, skeleton loader', phase: 4 },
  ];
}