import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
    const loadingService = inject(LoadingService);

    loadingService.show();

    return next(req).pipe(
        // finalize runs on complete OR error — always hides spinner
        finalize(() => loadingService.hide()) //##07
    );
};