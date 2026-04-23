import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { stockDetailResolver } from './core/resolvers/stock-detail.resolver';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';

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
        children: [ //##05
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
            },
            {
                path: 'news',
                loadComponent: () =>
                    import('./features/dashboard/news/news.component').then(m => m.NewsComponent)
            },
            {
                path: 'watchlist',
                loadComponent: () =>
                    import('./features/dashboard/watchlist/watchlist.component')
                        .then(m => m.WatchlistComponent)
            },
            {
                path: 'stock/:symbol',
                loadComponent: () =>
                    import('./features/dashboard/stock-detail/stock-detail.component')
                        .then(m => m.StockDetailComponent),
                resolve: { stockDetail: stockDetailResolver },         // prefetch before activate
                canDeactivate: [unsavedChangesGuard]                   // warn on unsaved notes
            }
        ]
    },
    {
        path: '**', //##06
        loadComponent: () =>
            import('./features/not-found/not-found.component').then(m => m.NotFoundComponent)
    }
];