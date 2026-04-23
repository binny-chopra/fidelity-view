import {
    Component, inject, OnInit, OnDestroy,
    ChangeDetectionStrategy, ViewChild, ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';

import { PortfolioService } from '../../../core/services/portfolio.service';
import { PortfolioHolding } from '../../../core/models/stock.model';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { ChangeColorPipe } from '../../../shared/pipes/change-color.pipe';
import { AddHoldingDialogComponent } from './add-holding-dialog.component';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-portfolio',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,  // OnPush — only updates on input/observable changes
    imports: [
        CommonModule, ReactiveFormsModule,
        MatTableModule, MatSortModule, MatPaginatorModule,
        MatDialogModule, MatButtonModule, MatFormFieldModule,
        MatInputModule, MatIconModule, MatTooltipModule,
        SkeletonLoaderComponent, ChangeColorPipe, RouterLink
    ],
    templateUrl: './portfolio.component.html',
    styleUrls: ['./portfolio.component.scss']
})
export class PortfolioComponent implements OnInit, OnDestroy {
    private portfolioService = inject(PortfolioService);
    private dialog = inject(MatDialog);
    private snackBar = inject(MatSnackBar);
    private destroy$ = new Subject<void>();
    private cdr = inject(ChangeDetectorRef);

    @ViewChild(MatSort) sort!: MatSort;
    @ViewChild(MatPaginator) paginator!: MatPaginator;

    displayedColumns = ['symbol', 'price', 'change', 'shares', 'marketValue', 'gainLoss', 'actions'];
    dataSource = new MatTableDataSource<PortfolioHolding>([]);
    isLoading = true;

    // Summary stats
    totalValue = 0;
    totalGainLoss = 0;
    totalGainPct = 0;

    ngOnInit(): void {
        // takeUntilDestroyed pattern — unsubscribes when component destroys
        this.portfolioService.portfolio$
            .pipe(takeUntil(this.destroy$))
            .subscribe(holdings => {

                this.isLoading = holdings.some(h => h.isLoading);

                this.dataSource.data = holdings;

                this.totalValue = holdings.reduce((s, h) => s + h.marketValue, 0);
                this.totalGainLoss = holdings.reduce((s, h) => s + h.gainLoss, 0);

                const totalCost = holdings.reduce((s, h) => s + h.avgCost * h.shares, 0);
                this.totalGainPct = totalCost > 0 ? (this.totalGainLoss / totalCost) * 100 : 0;

                this.cdr.markForCheck(); // 🔥 critical fix for OnPush
            });
    }

    ngAfterViewInit(): void {
        if (this.dataSource) {
            this.dataSource.paginator = this.paginator;
            this.dataSource.sort = this.sort;
        }
    }

    // trackBy — prevents full DOM re-render on each interval tick
    trackBySymbol(_: number, holding: PortfolioHolding): string {
        return holding.symbol;
    }

    openAddDialog(): void {
        const ref = this.dialog.open(AddHoldingDialogComponent, {
            width: '420px',
            panelClass: 'dark-dialog'
        });

        ref.afterClosed().subscribe(result => {
            if (result) {
                this.portfolioService.addHolding(result);
                this.snackBar.open(`${result.symbol} added to portfolio`, 'OK', { duration: 3000 });
            }
        });
    }

    removeHolding(symbol: string): void {
        this.portfolioService.removeHolding(symbol);
        this.snackBar.open(`${symbol} removed`, 'Undo', { duration: 3000 });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}