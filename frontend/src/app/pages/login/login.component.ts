import { NgIf } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSnackBarModule, MatIconModule],
  template: `
    <section class="auth-wrap">
      <mat-card class="auth-panel">
        <div class="auth-logo">
          <div class="auth-logo-icon">
            <mat-icon style="font-size: 28px; width: 28px; height: 28px;">account_balance</mat-icon>
          </div>
          <h2>Aegis Bank</h2>
          <p>{{ resetVerified ? 'Enter your new credentials' : forgotMode ? 'Verify your identity' : 'Secure Online Banking' }}</p>
        </div>

        <mat-card-content style="padding: 0 16px;">
          <!-- Sign In Form -->
          <form *ngIf="!forgotMode && !resetVerified" [formGroup]="loginForm" (ngSubmit)="submitLogin()">
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Username</mat-label>
              <mat-icon matPrefix>person</mat-icon>
              <input matInput formControlName="username" placeholder="Enter username" autocomplete="username">
            </mat-form-field>
            
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Password</mat-label>
              <mat-icon matPrefix>lock</mat-icon>
              <input matInput [type]="showPassword ? 'text' : 'password'" formControlName="password" placeholder="Enter password" autocomplete="current-password">
              <button mat-icon-button matSuffix type="button" (click)="showPassword = !showPassword" aria-label="Toggle password visibility">
                <mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
            </mat-form-field>
            
            <button mat-flat-button color="primary" class="full-width form-btn" [disabled]="loginForm.invalid">Sign In</button>
          </form>

          <!-- Forgot Password Verify Form -->
          <form *ngIf="forgotMode && !resetVerified" [formGroup]="verifyForm" (ngSubmit)="verifyForgotPassword()">
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Email Address</mat-label>
              <mat-icon matPrefix>email</mat-icon>
              <input matInput formControlName="email" type="email" placeholder="name@domain.com" autocomplete="email">
            </mat-form-field>
            
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Phone Number</mat-label>
              <mat-icon matPrefix>phone</mat-icon>
              <input matInput formControlName="phone" placeholder="Registered phone number">
            </mat-form-field>
            
            <button mat-flat-button color="primary" class="full-width form-btn" [disabled]="verifyForm.invalid">Verify Account</button>
          </form>

          <!-- Password Reset Form -->
          <form *ngIf="resetVerified" [formGroup]="resetForm" (ngSubmit)="resetPassword()">
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>New Password (min 8 chars)</mat-label>
              <mat-icon matPrefix>vpn_key</mat-icon>
              <input matInput type="password" formControlName="newPassword" placeholder="Enter new password" autocomplete="new-password">
            </mat-form-field>
            
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Confirm Password</mat-label>
              <mat-icon matPrefix>vpn_key</mat-icon>
              <input matInput type="password" formControlName="confirmPassword" placeholder="Confirm new password" autocomplete="new-password">
            </mat-form-field>
            
            <button mat-flat-button color="primary" class="full-width form-btn" [disabled]="resetForm.invalid">Update Password</button>
          </form>
        </mat-card-content>

        <mat-card-actions class="auth-actions">
          <div style="display: flex; justify-content: space-between; width: 100%; font-size: 14px;">
            <button mat-button type="button" *ngIf="!forgotMode" (click)="forgotMode = true">Forgot Password?</button>
            <button mat-button type="button" *ngIf="forgotMode" (click)="cancelForgot()">Back to login</button>
            <button mat-button type="button" routerLink="/register">Create Account</button>
          </div>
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
      width: min(440px, 100%);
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
      margin: 12px 0 24px;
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
    .full-width {
      width: 100%;
      margin-bottom: 8px;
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
    }
    .auth-actions button {
      color: var(--primary);
      font-weight: 600;
    }
  `]
})
export class LoginComponent implements OnInit {
  ngOnInit() {
    if (this.auth.isAuthenticated()) {
      this.router.navigateByUrl('/dashboard');
    }
  }
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);
  showPassword = false;
  forgotMode = false;
  resetVerified = false;
  readonly loginForm = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });
  readonly verifyForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required]
  });
  readonly resetForm = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(8)]]
  });

  submitLogin() {
    const v = this.loginForm.getRawValue();
    this.auth.login(v.username, v.password).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: err => this.snack.open(err.error?.message ?? 'Login failed', 'Close', { duration: 3500 })
    });
  }

  verifyForgotPassword() {
    const v = this.verifyForm.getRawValue();
    this.auth.verifyForgotPassword(v.email, v.phone).subscribe({
      next: () => this.resetVerified = true,
      error: err => this.snack.open(err.error?.message ?? 'Verification failed', 'Close', { duration: 3500 })
    });
  }

  resetPassword() {
    const verify = this.verifyForm.getRawValue();
    const reset = this.resetForm.getRawValue();
    if (reset.newPassword !== reset.confirmPassword) {
      this.snack.open('Passwords must match', 'Close', { duration: 2500 });
      return;
    }
    this.auth.resetPassword(verify.email, verify.phone, reset.newPassword, reset.confirmPassword).subscribe({
      next: () => {
        this.snack.open('Password updated', 'Close', { duration: 2500 });
        this.cancelForgot();
      },
      error: err => this.snack.open(err.error?.message ?? 'Password reset failed', 'Close', { duration: 3500 })
    });
  }

  cancelForgot() {
    this.forgotMode = false;
    this.resetVerified = false;
    this.verifyForm.reset();
    this.resetForm.reset();
  }
}
