import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-skeleton-loader',
    standalone: true,
    imports: [CommonModule],
    template: `
    @for (row of rows; track $index) {
      <div class="skeleton-row" [style.width]="width" [style.height]="height">
        <div class="shimmer"></div>
      </div>
    }
  `,
    styles: [`
    .skeleton-row {
      background: rgba(255,255,255,0.04);
      border-radius: 6px;
      margin-bottom: 10px;
      position: relative;
      overflow: hidden;
    }
    .shimmer {
      position: absolute; inset: 0;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255,255,255,0.07) 50%,
        transparent 100%
      );
      background-size: 600px 100%;
      animation: shimmer 1.6s infinite;
    }
    @keyframes shimmer {
      0%   { background-position: -600px 0; }
      100% { background-position:  600px 0; }
    }
  `]
})
export class SkeletonLoaderComponent {
    @Input() count = 5;
    @Input() height = '18px';
    @Input() width = '100%';
    get rows() { return Array(this.count); }
}