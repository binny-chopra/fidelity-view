import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

// This component is loaded DYNAMICALLY via ViewContainerRef
// Demonstrates createComponent() — Angular's dynamic component API
@Component({
    selector: 'app-stock-badge',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="badge" [class.up]="change >= 0" [class.down]="change < 0">
      <span class="symbol">{{ symbol }}</span>
      <span class="change">
        {{ change >= 0 ? '▲' : '▼' }} {{ change | number:'1.2-2' }}%
      </span>
    </div>
  `,
    styles: [`
    .badge {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 6px 14px; border-radius: 20px;
      font-size: 13px; font-weight: 700;
    }
    .badge.up   { background: rgba(16,185,129,.12); color: #10b981; border: 1px solid rgba(16,185,129,.25); }
    .badge.down { background: rgba(244,63,94,.12);  color: #f43f5e; border: 1px solid rgba(244,63,94,.25); }
    .symbol { letter-spacing: .5px; }
    .change { font-size: 12px; }
  `]
})
export class StockBadgeComponent {
    @Input() symbol = '';
    @Input() change = 0;
}