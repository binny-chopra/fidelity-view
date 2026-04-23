import {
    Component, inject, ChangeDetectionStrategy,
    OnInit, OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    ReactiveFormsModule, FormBuilder, Validators
} from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { WatchlistService, WatchlistItem } from '../../../core/services/watchlist.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { SkeletonLoaderComponent } from '../../../shared/components/skeleton-loader/skeleton-loader.component';
import { AddWatchDialogComponent } from './add-watch-dialog.component';

@Component({
    selector: 'app-watchlist',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule, ReactiveFormsModule,
        MatDialogModule, MatButtonModule,
        MatIconModule, MatTooltipModule,
        MatFormFieldModule, MatInputModule,
        SkeletonLoaderComponent
    ],
    templateUrl: './watchlist.component.html',
    styleUrls: ['./watchlist.component.scss']
})
export class WatchlistComponent implements OnInit, OnDestroy {
    watchlistService = inject(WatchlistService);
    notifService = inject(NotificationService);
    private dialog = inject(MatDialog);
    private snackBar = inject(MatSnackBar);
    private destroy$ = new Subject<void>();

    watchlist$ = this.watchlistService.watchlist$;

    // ReplaySubject demo — late subscriber still gets last 3 notifications
    notifications: AppNotification[] = [];

    ngOnInit(): void {
        // Subscribe AFTER app has been running — ReplaySubject replays
        // the last 3 alerts that already fired (e.g., price alerts on load)
        this.notifService.notifications$
            .pipe(takeUntil(this.destroy$))
            .subscribe(notif => {
                this.notifications = [notif, ...this.notifications].slice(0, 5);
            });
    }

    openAddDialog(): void {
        const ref = this.dialog.open(AddWatchDialogComponent, {
            width: '400px',
            panelClass: 'dark-dialog'
        });
        ref.afterClosed().subscribe(result => {
            if (result) {
                this.watchlistService.add(result.symbol, result.companyName);
            }
        });
    }

    remove(symbol: string): void {
        this.watchlistService.remove(symbol);
    }

    // Demonstrates exhaustMap — rapid clicks ignored while fetching
    refresh(): void {
        this.watchlistService.triggerRefresh();
        this.snackBar.open('Refreshing prices…', '', { duration: 1500 });
    }

    trackBySymbol(_: number, item: WatchlistItem): string {
        return item.symbol;
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}