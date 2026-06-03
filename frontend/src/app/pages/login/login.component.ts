import { NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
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
        <mat-card-header><mat-card-title>{{ resetVerified ? 'Reset password' : forgotMode ? 'Forgot password' : 'Sign in to Aegis Bank' }}</mat-card-title></mat-card-header>
        <mat-card-content>
          <form *ngIf="!forgotMode && !resetVerified" [formGroup]="loginForm" (ngSubmit)="submitLogin()">
            <mat-form-field class="full-width"><mat-label>Username</mat-label><input matInput formControlName="username"></mat-form-field>
            <mat-form-field class="full-width">
              <mat-label>Password</mat-label>
              <input matInput [type]="showPassword ? 'text' : 'password'" formControlName="password">
              <button mat-icon-button matSuffix type="button" (click)="showPassword = !showPassword"><mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon></button>
            </mat-form-field>
            <button mat-flat-button color="primary" class="full-width" [disabled]="loginForm.invalid">Login</button>
          </form>

          <form *ngIf="forgotMode && !resetVerified" [formGroup]="verifyForm" (ngSubmit)="verifyForgotPassword()">
            <mat-form-field class="full-width"><mat-label>Email Address</mat-label><input matInput formControlName="email"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Phone Number</mat-label><input matInput formControlName="phone"></mat-form-field>
            <button mat-flat-button color="primary" class="full-width" [disabled]="verifyForm.invalid">Verify</button>
          </form>

          <form *ngIf="resetVerified" [formGroup]="resetForm" (ngSubmit)="resetPassword()">
            <mat-form-field class="full-width"><mat-label>New Password</mat-label><input matInput type="password" formControlName="newPassword"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Confirm Password</mat-label><input matInput type="password" formControlName="confirmPassword"></mat-form-field>
            <button mat-flat-button color="primary" class="full-width" [disabled]="resetForm.invalid">Update Password</button>
          </form>
        </mat-card-content>
        <mat-card-actions class="auth-actions">
          <button mat-button type="button" *ngIf="!forgotMode" (click)="forgotMode = true">Forgot Password?</button>
          <button mat-button type="button" *ngIf="forgotMode" (click)="cancelForgot()">Back to login</button>
          <a routerLink="/register">Create New Account</a>
        </mat-card-actions>
      </mat-card>
    </section>
  `
})
export class LoginComponent {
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
