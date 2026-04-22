import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

interface MarketIndex {
  name: string;
  value: string;
  change: string;
  up: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  searchQuery = '';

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