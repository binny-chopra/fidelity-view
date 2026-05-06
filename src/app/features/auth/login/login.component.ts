import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule
    ],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    loginForm!: FormGroup;
    isLoading = false;
    hidePassword = true;
    errorMessage = '';
    private returnUrl = '/dashboard';

    ngOnInit(): void {
        // Redirect if already logged in
        if (this.authService.isLoggedIn) {
            this.router.navigate(['/dashboard']);
            return;
        }

        // Capture return URL from query params (set by auth guard)
        this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';

        this.loginForm = this.fb.group({
            email: ['eve.holt@reqres.in', [Validators.required, Validators.email]],
            password: ['cityslicka', [Validators.required, Validators.minLength(6)]]
        });
    }

    // Convenience getters for template
    get emailControl() { return this.loginForm.get('email')!; }
    get passwordControl() { return this.loginForm.get('password')!; }

    onSubmit(): void {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched(); //##01
            return;
        }

        this.isLoading = true;
        this.errorMessage = '';

        const { email, password } = this.loginForm.value;

        this.authService.login(email, password).subscribe({
            next: () => {
                this.router.navigateByUrl(this.returnUrl);
            },
            error: (err: Error) => {
                this.errorMessage = err.message;
                this.isLoading = false;
            }
        });
    }

    // state
    isVisible = signal(false);

    // derived state
    message = computed(() =>
        this.isVisible() ? 'Welcome! 👋' : 'Click button to show message'
    );

    toggle() {
        this.isVisible.set(!this.isVisible());
    }
}