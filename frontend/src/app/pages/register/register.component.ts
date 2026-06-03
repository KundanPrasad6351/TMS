import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatSnackBarModule],
  template: `
    <section class="auth-wrap">
      <mat-card class="auth-panel">
        <mat-card-header><mat-card-title>Create New Account</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <mat-form-field class="full-width"><mat-label>Username</mat-label><input matInput formControlName="username"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Full Name</mat-label><input matInput formControlName="fullName"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Date of Birth</mat-label><input matInput type="date" formControlName="dateOfBirth"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Gender</mat-label><mat-select formControlName="gender"><mat-option value="MALE">Male</mat-option><mat-option value="FEMALE">Female</mat-option><mat-option value="OTHER">Other</mat-option></mat-select></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Email Address</mat-label><input matInput formControlName="email"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Phone Number</mat-label><input matInput formControlName="phone"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Password</mat-label><input matInput type="password" formControlName="password"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Confirm Password</mat-label><input matInput type="password" formControlName="confirmPassword"></mat-form-field>
            <button mat-flat-button color="primary" class="full-width" [disabled]="form.invalid">Register</button>
          </form>
        </mat-card-content>
        <mat-card-actions><a routerLink="/login">Already registered?</a></mat-card-actions>
      </mat-card>
    </section>
  `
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
