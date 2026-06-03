import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Account, UserProfile } from '../../models/api.models';
import { BankingApiService } from '../../services/banking-api.service';

@Component({
  standalone: true,
  imports: [NgIf, NgFor, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatSnackBarModule],
  template: `
    <main class="page">
      <div class="page-header"><div><h1>Profile</h1><p class="metric">User information and security settings</p></div></div>

      <mat-card *ngIf="profile">
        <mat-card-content class="profile-grid">
          <div><span>Username</span><strong>{{ profile.username }}</strong></div>
          <div><span>Full Name</span><strong>{{ profile.fullName }}</strong></div>
          <div><span>Date of Birth</span><strong>{{ profile.dateOfBirth }}</strong></div>
          <div><span>Gender</span><strong>{{ profile.gender }}</strong></div>
          <div><span>Email Address</span><strong>{{ profile.email }}</strong></div>
          <div><span>Phone Number</span><strong>{{ profile.phone }}</strong></div>
        </mat-card-content>
        <mat-card-actions>
          <button mat-button (click)="mode = 'password'">Change Password</button>
          <button mat-button (click)="mode = 'changePin'">Change Transaction PIN</button>
          <button mat-button (click)="mode = 'forgotPin'">Forgot PIN</button>
        </mat-card-actions>
      </mat-card>

      <mat-card class="security-card" *ngIf="mode === 'password'">
        <mat-card-header><mat-card-title>Change Password</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="passwordForm">
            <mat-form-field class="full-width"><mat-label>Current Password</mat-label><input matInput type="password" formControlName="currentPassword"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>New Password</mat-label><input matInput type="password" formControlName="newPassword"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Confirm Password</mat-label><input matInput type="password" formControlName="confirmPassword"></mat-form-field>
          </form>
        </mat-card-content>
        <mat-card-actions><button mat-button (click)="mode = null">Cancel</button><button mat-flat-button color="primary" [disabled]="passwordForm.invalid" (click)="changePassword()">Update</button></mat-card-actions>
      </mat-card>

      <mat-card class="security-card" *ngIf="mode === 'changePin'">
        <mat-card-header><mat-card-title>Change Transaction PIN</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="changePinForm">
            <mat-form-field class="full-width"><mat-label>Select Account</mat-label><mat-select formControlName="accountNumber"><mat-option *ngFor="let a of accounts" [value]="a.accountNumber">{{ a.accountName }} - {{ a.accountNumber }}</mat-option></mat-select></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Old PIN</mat-label><input matInput type="password" formControlName="oldPin"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>New PIN</mat-label><input matInput type="password" formControlName="newPin"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Confirm New PIN</mat-label><input matInput type="password" formControlName="confirmNewPin"></mat-form-field>
          </form>
        </mat-card-content>
        <mat-card-actions><button mat-button (click)="mode = null">Cancel</button><button mat-flat-button color="primary" [disabled]="changePinForm.invalid" (click)="changePin()">Update PIN</button></mat-card-actions>
      </mat-card>

      <mat-card class="security-card" *ngIf="mode === 'forgotPin'">
        <mat-card-header><mat-card-title>Forgot Transaction PIN</mat-card-title></mat-card-header>
        <mat-card-content>
          <form [formGroup]="forgotPinForm">
            <mat-form-field class="full-width"><mat-label>Email Address</mat-label><input matInput formControlName="email"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Phone Number</mat-label><input matInput formControlName="phone"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Select Account</mat-label><mat-select formControlName="accountNumber"><mat-option *ngFor="let a of accounts" [value]="a.accountNumber">{{ a.accountName }} - {{ a.accountNumber }}</mat-option></mat-select></mat-form-field>
            <mat-form-field class="full-width"><mat-label>New PIN</mat-label><input matInput type="password" formControlName="newPin"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Confirm PIN</mat-label><input matInput type="password" formControlName="confirmPin"></mat-form-field>
          </form>
        </mat-card-content>
        <mat-card-actions><button mat-button (click)="mode = null">Cancel</button><button mat-flat-button color="primary" [disabled]="forgotPinForm.invalid" (click)="forgotPin()">Reset PIN</button></mat-card-actions>
      </mat-card>
    </main>
  `,
  styles: [`.profile-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.profile-grid span{display:block;color:var(--muted);font-size:13px}.profile-grid strong{display:block;margin-top:6px}.security-card{margin-top:18px}`]
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(BankingApiService);
  private readonly snack = inject(MatSnackBar);
  profile: UserProfile | null = null;
  accounts: Account[] = [];
  mode: 'password' | 'changePin' | 'forgotPin' | null = null;
  readonly passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(8)]]
  });
  readonly changePinForm = this.fb.nonNullable.group({
    accountNumber: ['', Validators.required],
    oldPin: ['', Validators.required],
    newPin: ['', [Validators.required, Validators.pattern(/^\d{4,6}$/)]],
    confirmNewPin: ['', Validators.required]
  });
  readonly forgotPinForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    accountNumber: ['', Validators.required],
    newPin: ['', [Validators.required, Validators.pattern(/^\d{4,6}$/)]],
    confirmPin: ['', Validators.required]
  });

  ngOnInit() {
    this.api.profile().subscribe(profile => {
      this.profile = profile;
      this.forgotPinForm.patchValue({ email: profile.email, phone: profile.phone ?? '' });
    });
    this.api.accounts().subscribe(accounts => this.accounts = accounts);
  }

  changePassword() {
    const v = this.passwordForm.getRawValue();
    if (v.newPassword !== v.confirmPassword) {
      this.snack.open('Passwords must match', 'Close', { duration: 2500 });
      return;
    }
    this.api.changePassword(v.currentPassword, v.newPassword, v.confirmPassword).subscribe({
      next: () => { this.mode = null; this.snack.open('Password updated', 'Close', { duration: 2500 }); },
      error: err => this.snack.open(err.error?.message ?? 'Password update failed', 'Close', { duration: 3500 })
    });
  }

  changePin() {
    const v = this.changePinForm.getRawValue();
    if (v.newPin !== v.confirmNewPin) {
      this.snack.open('PIN entries must match', 'Close', { duration: 2500 });
      return;
    }
    this.api.changeTransactionPin(v.accountNumber, v.oldPin, v.newPin, v.confirmNewPin).subscribe({
      next: () => { this.mode = null; this.snack.open('Transaction PIN updated', 'Close', { duration: 2500 }); },
      error: err => this.snack.open(err.error?.message ?? 'PIN update failed', 'Close', { duration: 3500 })
    });
  }

  forgotPin() {
    const v = this.forgotPinForm.getRawValue();
    if (v.newPin !== v.confirmPin) {
      this.snack.open('PIN entries must match', 'Close', { duration: 2500 });
      return;
    }
    this.api.forgotTransactionPin(v.email, v.phone, v.accountNumber, v.newPin, v.confirmPin).subscribe({
      next: () => { this.mode = null; this.snack.open('Transaction PIN reset', 'Close', { duration: 2500 }); },
      error: err => this.snack.open(err.error?.message ?? 'PIN reset failed', 'Close', { duration: 3500 })
    });
  }
}
