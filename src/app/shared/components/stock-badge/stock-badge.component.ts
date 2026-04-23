import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

// This component is loaded DYNAMICALLY via ViewContainerRef
// Demonstrates createComponent() — Angular's dynamic component API
@Component({
  selector: 'app-stock-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-badge.component.html',
  styleUrls: ['./stock-badge.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StockBadgeComponent {
  @Input() symbol = '';
  @Input() change = 0;
}