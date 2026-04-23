import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

// Reusable card with multi-slot content projection
// Demonstrates ng-content with named slots
@Component({
    selector: 'app-card',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="card" [class.compact]="compact">

      <!-- Named slot: header -->
      <div class="card-header" *ngIf="hasHeader">
        <ng-content select="[card-header]" />
      </div>

      <!-- Default slot: body -->
      <div class="card-body">
        <ng-content />
      </div>

      <!-- Named slot: footer -->
      <div class="card-footer" *ngIf="hasFooter">
        <ng-content select="[card-footer]" />
      </div>

    </div>
  `,
    styles: [`
    .card {
      background: #111d30;
      border: 1px solid rgba(255,255,255,.07);
      border-radius: 14px; overflow: hidden;
    }
    .card.compact .card-body { padding: 14px 16px; }
    .card-header {
      padding: 16px 20px;
      border-bottom: 1px solid rgba(255,255,255,.07);
    }
    .card-body { padding: 20px; }
    .card-footer {
      padding: 12px 20px;
      border-top: 1px solid rgba(255,255,255,.07);
      background: rgba(255,255,255,.02);
    }
  `]
})
export class CardComponent {
    @Input() compact = false;
    @Input() hasHeader = true;
    @Input() hasFooter = false;
}