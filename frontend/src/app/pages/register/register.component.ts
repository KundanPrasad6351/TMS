import { NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatSnackBarModule, MatIconModule],
  template: `
    <section class="auth-wrap">
      <mat-card class="auth-panel">
        <div class="auth-logo">
          <div class="auth-logo-icon">
            <mat-icon style="font-size: 28px; width: 28px; height: 28px;">person_add</mat-icon>
          </div>
          <h2>Create Account</h2>
          <p>Register for Aegis Bank Online Portal</p>
        </div>

        <mat-card-content style="padding: 0 16px;">
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="register-grid">
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Username</mat-label>
                <mat-icon matPrefix>person</mat-icon>
                <input matInput formControlName="username" placeholder="e.g. john_doe">
                <mat-error *ngIf="form.get('username')?.hasError('minlength')">Must be at least 3 characters</mat-error>
              </mat-form-field>
              
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Full Name</mat-label>
                <mat-icon matPrefix>badge</mat-icon>
                <input matInput formControlName="fullName" placeholder="e.g. John Doe">
              </mat-form-field>
              
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Date of Birth</mat-label>
                <input matInput type="date" formControlName="dateOfBirth">
              </mat-form-field>
              
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Gender</mat-label>
                <mat-select formControlName="gender">
                  <mat-option value="MALE">Male</mat-option>
                  <mat-option value="FEMALE">Female</mat-option>
                  <mat-option value="OTHER">Other</mat-option>
                </mat-select>
              </mat-form-field>
              
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Email Address</mat-label>
                <mat-icon matPrefix>email</mat-icon>
                <input matInput formControlName="email" type="email" placeholder="john@example.com">
                <mat-error *ngIf="form.get('email')?.hasError('email')">Invalid email address</mat-error>
              </mat-form-field>
              
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Phone Number</mat-label>
                <mat-icon matPrefix>phone</mat-icon>
                <input matInput formControlName="phone" placeholder="Registered phone number">
              </mat-form-field>
              
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Password (min 8 chars)</mat-label>
                <mat-icon matPrefix>lock</mat-icon>
                <input matInput type="password" formControlName="password" placeholder="••••••••">
              </mat-form-field>
              
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Confirm Password</mat-label>
                <mat-icon matPrefix>lock</mat-icon>
                <input matInput type="password" formControlName="confirmPassword" placeholder="••••••••">
              </mat-form-field>
            </div>
            
            <button mat-flat-button color="primary" class="full-width form-btn" [disabled]="form.invalid">Register</button>
          </form>
        </mat-card-content>

        <mat-card-actions class="auth-actions">
          <a routerLink="/login">Already registered? Sign In</a>
        </mat-card-actions>
      </mat-card>
    </section>
  `,
  styles: [`
    .auth-wrap {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: radial-gradient(circle at 10% 20%, var(--primary-soft) 0%, transparent 40%),
                  radial-gradient(circle at 90% 80%, var(--primary-soft) 0%, transparent 40%);
    }
    .auth-panel {
      width: min(640px, 100%);
      border-radius: 20px;
      box-shadow: var(--shadow);
      border: 1px solid var(--line);
      background: var(--surface);
      overflow: hidden;
      padding: 12px;
    }
    .auth-logo {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      margin: 12px 0 20px;
    }
    .auth-logo-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      display: grid;
      place-items: center;
      background: var(--primary);
      color: #fff;
      box-shadow: 0 8px 16px rgba(37,99,235,.2);
    }
    .auth-logo h2 {
      font-size: 22px;
      font-weight: 700;
      margin: 0;
      color: var(--text);
    }
    .auth-logo p {
      font-size: 13px;
      color: var(--muted);
      margin: 0;
    }
    .register-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px 16px;
    }
    .full-width {
      width: 100%;
    }
    .form-btn {
      padding: 12px;
      font-weight: 600;
      border-radius: 10px;
      margin-top: 12px;
      height: 48px;
    }
    .auth-actions {
      margin-top: 16px;
      padding: 8px 16px;
      justify-content: center;
    }
    .auth-actions a {
      color: var(--primary);
      font-weight: 600;
      font-size: 14px;
      text-decoration: none;
    }
    .auth-actions a:hover {
      text-decoration: underline;
    }
    @media (max-width: 600px) {
      .register-grid {
        grid-template-columns: 1fr;
        gap: 0;
      }
    }
  `]
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);
  readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    fullName: ['', Validators.required],
    dateOfBirth: ['', Validators.required],
    gender: ['MALE' as 'MALE' | 'FEMALE' | 'OTHER', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(8)]]
  });

  submit() {
    const v = this.form.getRawValue();
    if (v.password !== v.confirmPassword) {
      this.snack.open('Passwords must match', 'Close', { duration: 2500 });
      return;
    }
    this.auth.register(v).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: err => this.snack.open(err.error?.message ?? 'Registration failed', 'Close', { duration: 3500 })
    });
  }
}
