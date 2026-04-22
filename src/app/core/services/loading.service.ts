import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoadingService {
    // Private subject — only this service controls loading state
    private loadingSubject = new BehaviorSubject<boolean>(false);

    // Public observable — components subscribe to this
    loading$ = this.loadingSubject.asObservable();

    show(): void {
        this.loadingSubject.next(true);
    }

    hide(): void {
        this.loadingSubject.next(false);
    }
}