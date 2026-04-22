import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-add-holding-dialog',
    standalone: true,
    imports: [
        CommonModule, ReactiveFormsModule,
        MatDialogModule, MatFormFieldModule,
        MatInputModule, MatButtonModule
    ],
    template: `
    <div class="dialog-wrap">
      <h2 class="dialog-title">Add Holding</h2>
      <p class="dialog-sub">Enter stock details to add to your portfolio</p>

      <div [formGroup]="form" class="form-body">
        <mat-form-field appearance="outline" class="full">
          <mat-label>Symbol</mat-label>
          <input matInput formControlName="symbol"
                 placeholder="e.g. TSLA" style="text-transform:uppercase" />
          @if (form.get('symbol')?.hasError('required') && form.get('symbol')?.touched) {
            <mat-error>Symbol is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Company Name</mat-label>
          <input matInput formControlName="companyName" placeholder="e.g. Tesla Inc." />
        </mat-form-field>

        <div class="two-col">
          <mat-form-field appearance="outline">
            <mat-label>Shares</mat-label>
            <input matInput formControlName="shares" type="number" placeholder="10" />
            @if (form.get('shares')?.hasError('min') && form.get('shares')?.touched) {
              <mat-error>Must be > 0</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Avg Cost ($)</mat-label>
            <input matInput formControlName="avgCost" type="number" placeholder="150.00" />
          </mat-form-field>
        </div>
      </div>

      <div class="dialog-actions">
        <button mat-button (click)="dialogRef.close()">Cancel</button>
        <button class="add-btn" (click)="submit()">Add to Portfolio</button>
      </div>
    </div>
  `,
    styles: [`
    .dialog-wrap {
      background: #111d30; padding: 28px; border-radius: 16px;
      min-width: 380px;
    }
    .dialog-title {
      font-family: Georgia, serif; font-size: 20px;
      font-weight: 400; color: #f0f4ff; margin-bottom: 4px;
    }
    .dialog-sub { font-size: 12px; color: rgba(160,185,230,.4); margin-bottom: 24px; }
    .form-body { display: flex; flex-direction: column; gap: 4px; }
    .full { width: 100%; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .dialog-actions {
      display: flex; justify-content: flex-end;
      gap: 12px; margin-top: 20px;
    }
    .add-btn {
      background: #2563eb; color: white; border: none;
      border-radius: 9px; padding: 10px 20px;
      font-size: 13px; font-weight: 600; cursor: pointer;
      font-family: 'DM Sans', sans-serif;
      &:hover { opacity: .85; }
    }
    ::ng-deep {
      .mat-mdc-form-field-flex { background: rgba(255,255,255,.04) !important; }
      .mdc-notched-outline__leading,
      .mdc-notched-outline__notch,
      .mdc-notched-outline__trailing { border-color: rgba(255,255,255,.12) !important; }
      .mat-mdc-input-element { color: #fff !important; }
      .mat-mdc-floating-label { color: rgba(255,255,255,.45) !important; }
      .mat-mdc-button { color: rgba(200,215,255,.5) !important; }
    }
  `]
})
export class AddHoldingDialogComponent {
    dialogRef = inject(MatDialogRef<AddHoldingDialogComponent>);
    private fb = inject(FormBuilder);

    form = this.fb.group({
        symbol: ['', [Validators.required]],
        companyName: ['', [Validators.required]],
        shares: [0, [Validators.required, Validators.min(1)]],
        avgCost: [0, [Validators.required, Validators.min(0.01)]]
    });

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        this.dialogRef.close({
            ...this.form.value,
            symbol: this.form.value.symbol?.toUpperCase()
        });
    }
}