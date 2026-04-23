import { Injectable } from '@angular/core';
import { ReplaySubject, Observable } from 'rxjs';

export interface AppNotification {
    id: string;
    message: string;
    type: 'success' | 'warning' | 'info';
    timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
    // ReplaySubject(3) — replays last 3 notifications to any late subscriber
    // Key difference from BehaviorSubject: replays MULTIPLE past values
    // Use case: notification panel that opens after alerts were already fired
    private notifSubject = new ReplaySubject<AppNotification>(3);

    notifications$: Observable<AppNotification> = this.notifSubject.asObservable();

    push(message: string, type: AppNotification['type'] = 'info'): void {
        this.notifSubject.next({
            id: Date.now().toString(),
            message,
            type,
            timestamp: new Date()
        });
    }
}