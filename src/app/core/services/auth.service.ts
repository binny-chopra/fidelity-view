import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, tap, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

export interface AuthResponse {
    token: string;
}

export interface User {
    email: string;
    token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private router = inject(Router);

    // BehaviorSubject holds current user state — null means logged out
    private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());

    // Expose as observable so components can't call .next() directly
    currentUser$ = this.currentUserSubject.asObservable(); //##02

    get isLoggedIn(): boolean {
        return !!this.currentUserSubject.value;
    }

    get token(): string | null {
        return this.currentUserSubject.value?.token ?? null;
    }

    login(email: string, password: string): Observable<AuthResponse> { //##02a
        // Mock auth — simulates HTTP delay, same Observable pattern
        // Swap this for real HTTP call in production
        const validEmail = 'eve.holt@reqres.in';
        const validPassword = 'cityslicka';

        const response$: Observable<AuthResponse> = new Observable(observer => {
            setTimeout(() => {
                if (email === validEmail && password === validPassword) {
                    observer.next({ token: 'mock-jwt-token-fidelityview-2024' });
                    observer.complete();
                } else {
                    observer.error({ error: { error: 'Invalid credentials' } });
                }
            }, 800); // Simulates network latency
        });

        return response$.pipe(
            tap(response => {
                const user: User = { email, token: response.token };
                localStorage.setItem('fv_user', JSON.stringify(user)); //##12a
                this.currentUserSubject.next(user); //##12b
            }),
            catchError(err => { //##08a
                return throwError(() => new Error(err.error?.error || 'Login failed'));
            })
        );
    }

    logout(): void {
        localStorage.removeItem('fv_user');
        this.currentUserSubject.next(null);
        this.router.navigate(['/auth/login']);
    }

    private getUserFromStorage(): User | null {
        try {
            const stored = localStorage.getItem('fv_user');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    }
}