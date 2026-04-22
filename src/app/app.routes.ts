import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    {
        path: 'auth/login',
        loadComponent: () =>
            import('./features/auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'dashboard',
        loadComponent: () =>
            import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [authGuard],
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./features/dashboard/home/home.component').then(m => m.HomeComponent)
            },
            {
                path: 'portfolio',
                loadComponent: () =>
                    import('./features/dashboard/portfolio/portfolio.component')
                        .then(m => m.PortfolioComponent)
            }
        ]
    },
    {
        path: '**',
        loadComponent: () =>
            import('./features/not-found/not-found.component').then(m => m.NotFoundComponent)
    }
];