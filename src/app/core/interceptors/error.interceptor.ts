import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const snackBar = inject(MatSnackBar);
    const authService = inject(AuthService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => { //##08b
            let message = 'An unexpected error occurred';

            if (error.status === 401) {
                message = 'Session expired. Please login again.';
                authService.logout();
            } else if (error.status === 403) {
                message = 'You are not authorized to perform this action.';
            } else if (error.status === 404) {
                message = 'Resource not found.';
            } else if (error.status === 0) {
                message = 'Network error. Please check your connection.';
            } else if (error.error?.message) {
                message = error.error.message;
            }

            snackBar.open(message, 'Dismiss', {
                duration: 4000,
                panelClass: ['error-snackbar']
            });

            return throwError(() => error);
        })
    );
};