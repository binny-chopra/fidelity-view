import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-not-found',
    standalone: true,
    imports: [RouterLink, MatButtonModule],
    template: `
    <div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;
                justify-content:center;background:#0a0f1e;color:white;text-align:center">
      <h1 style="font-size:96px;margin:0;color:rgba(255,255,255,0.1);font-family:Georgia,serif">404</h1>
      <h2 style="color:rgba(255,255,255,0.8);margin:8px 0">Page Not Found</h2>
      <p style="color:rgba(255,255,255,0.4);margin-bottom:32px">The page you're looking for doesn't exist.</p>
      <a mat-raised-button routerLink="/dashboard"
         style="background:#0052cc;color:white">Go to Dashboard</a>
    </div>
  `
})
export class NotFoundComponent { }