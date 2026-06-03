import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Account, UserProfile } from '../../models/api.models';
import { BankingApiService } from '../../services/banking-api.service';

@Component({
  standalone: true,
  imports: [NgIf, NgFor, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatSnackBarModule, MatIconModule],
  template: `
    <main class="page">
      <div class="page-header">
        <div>
          <h1>Profile & Security</h1>
          <p class="metric">Manage your personal credentials, contact details, and transaction safety PINs</p>
        </div>
      </div>

      <div class="profile-layout" *ngIf="profile">
        <!-- User Info Details Card -->
        <mat-card class="details-panel">
          <mat-card-content style="padding: 24px;">
            <div class="avatar-sec">
              <div class="profile-avatar">{{ initials(profile.fullName) }}</div>
              <h3>{{ profile.fullName }}</h3>
              <p class="role-text">Retail Banking Customer</p>
            </div>

            <div class="info-list">
              <div class="info-item">
                <mat-icon>person</mat-icon>
                <div>
                  <span class="label">Username</span>
                  <strong>{{ profile.username }}</strong>
                </div>
              </div>
              
              <div class="info-item">
                <mat-icon>email</mat-icon>
                <div>
                  <span class="label">Email Address</span>
                  <strong>{{ profile.email }}</strong>
                </div>
              </div>

              <div class="info-item">
                <mat-icon>phone</mat-icon>
                <div>
                  <span class="label">Phone Number</span>
                  <strong>{{ profile.phone || 'Not Provided' }}</strong>
                </div>
              </div>

              <div class="info-item">
                <mat-icon>cake</mat-icon>
                <div>
                  <span class="label">Date of Birth</span>
                  <strong>{{ profile.dateOfBirth }}</strong>
                </div>
              </div>

              <div class="info-item">
                <mat-icon>wc</mat-icon>
                <div>
                  <span class="label">Gender</span>
                  <strong style="text-transform: capitalize;">{{ profile.gender?.toLowerCase() || '' }}</strong>
                </div>
              </div>
            </div>

            <div class="security-triggers">
              <button mat-flat-button color="primary" class="trigger-btn" (click)="setMode('password')">
                <mat-icon>key</mat-icon> Change Password
              </button>
              <button mat-stroked-button class="trigger-btn" (click)="setMode('changePin')">
                <mat-icon>dialpad</mat-icon> Change Transaction PIN
              </button>
              <button mat-stroked-button class="trigger-btn" (click)="setMode('forgotPin')">
                <mat-icon>lock_reset</mat-icon> Reset PIN / Forgot PIN
              </button>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Security Action Content panel (Right panel) -->
        <div class="action-panel">
          <mat-card *ngIf="mode === 'password'" class="security-card">
            <mat-card-header>
              <mat-card-title>Change Password</mat-card-title>
            </mat-card-header>
            <mat-card-content style="padding-top: 16px;">
              <form [formGroup]="passwordForm">
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>Current Password</mat-label>
                  <input matInput type="password" formControlName="currentPassword">
                </mat-form-field>
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>New Password (min 8 chars)</mat-label>
                  <input matInput type="password" formControlName="newPassword">
                </mat-form-field>
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>Confirm Password</mat-label>
                  <input matInput type="password" formControlName="confirmPassword">
                </mat-form-field>
              </form>
            </mat-card-content>
            <mat-card-actions style="justify-content: flex-end; gap: 8px; padding: 16px;">
              <button mat-button (click)="mode = null">Cancel</button>
              <button mat-flat-button color="primary" [disabled]="passwordForm.invalid" (click)="changePassword()">Update Password</button>
            </mat-card-actions>
          </mat-card>

          <mat-card *ngIf="mode === 'changePin'" class="security-card">
            <mat-card-header>
              <mat-card-title>Change Transaction PIN</mat-card-title>
            </mat-card-header>
            <mat-card-content style="padding-top: 16px;">
              <form [formGroup]="changePinForm">
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>Select Account</mat-label>
                  <mat-select formControlName="accountNumber">
                    <mat-option *ngFor="let a of accounts" [value]="a.accountNumber">
                      {{ a.accountName }} - {{ a.accountNumber }}
                    </mat-option>
                  </mat-select>
                </mat-form-field>
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>Old PIN</mat-label>
                  <input matInput type="password" formControlName="oldPin" maxlength="4" placeholder="••••">
                </mat-form-field>
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>New PIN (exactly 4 digits)</mat-label>
                  <input matInput type="password" formControlName="newPin" maxlength="4" placeholder="••••" inputmode="numeric">
                  <mat-error *ngIf="changePinForm.get('newPin')?.hasError('pattern')">PIN must be exactly 4 digits</mat-error>
                </mat-form-field>
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>Confirm New PIN</mat-label>
                  <input matInput type="password" formControlName="confirmNewPin" maxlength="4" placeholder="••••" inputmode="numeric">
                </mat-form-field>
              </form>
            </mat-card-content>
            <mat-card-actions style="justify-content: flex-end; gap: 8px; padding: 16px;">
              <button mat-button (click)="mode = null">Cancel</button>
              <button mat-flat-button color="primary" [disabled]="changePinForm.invalid" (click)="changePin()">Update PIN</button>
            </mat-card-actions>
          </mat-card>

          <mat-card *ngIf="mode === 'forgotPin'" class="security-card">
            <mat-card-header>
              <mat-card-title>Forgot / Reset Transaction PIN</mat-card-title>
            </mat-card-header>
            <mat-card-content style="padding-top: 16px;">
              <form [formGroup]="forgotPinForm">
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>Email Address</mat-label>
                  <input matInput formControlName="email">
                </mat-form-field>
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>Phone Number</mat-label>
                  <input matInput formControlName="phone">
                </mat-form-field>
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>Select Account</mat-label>
                  <mat-select formControlName="accountNumber">
                    <mat-option *ngFor="let a of accounts" [value]="a.accountNumber">
                      {{ a.accountName }} - {{ a.accountNumber }}
                    </mat-option>
                  </mat-select>
                </mat-form-field>
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>New PIN (exactly 4 digits)</mat-label>
                  <input matInput type="password" formControlName="newPin" maxlength="4" placeholder="••••" inputmode="numeric">
                  <mat-error *ngIf="forgotPinForm.get('newPin')?.hasError('pattern')">PIN must be exactly 4 digits</mat-error>
                </mat-form-field>
                <mat-form-field class="full-width" appearance="outline">
                  <mat-label>Confirm PIN</mat-label>
                  <input matInput type="password" formControlName="confirmPin" maxlength="4" placeholder="••••" inputmode="numeric">
                </mat-form-field>
              </form>
            </mat-card-content>
            <mat-card-actions style="justify-content: flex-end; gap: 8px; padding: 16px;">
              <button mat-button (click)="mode = null">Cancel</button>
              <button mat-flat-button color="primary" [disabled]="forgotPinForm.invalid" (click)="forgotPin()">Reset PIN</button>
            </mat-card-actions>
          </mat-card>

          <!-- Action Idle Placeholder -->
          <mat-card *ngIf="!mode" class="idle-card">
            <mat-card-content>
              <mat-icon class="idle-icon">shield</mat-icon>
              <h3>Security Settings</h3>
              <p>Select an option from the profile sidebar to change your password, update your transaction security PINs, or request a PIN reset.</p>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </main>
  `,
  styles: [`
    .profile-layout {
      display: grid;
      grid-template-columns: 1.2fr 1.5fr;
      gap: 24px;
      align-items: start;
    }
    .details-panel {
      border-radius: 16px;
      border: 1px solid var(--line);
      box-shadow: var(--shadow);
    }
    .avatar-sec {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 24px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--line);
    }
    .profile-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: linear-gradient(135deg, var(--primary), #10b981);
      color: #fff;
      font-size: 28px;
      font-weight: 800;
      margin-bottom: 12px;
      box-shadow: 0 8px 24px rgba(37, 99, 235, 0.15);
    }
    .avatar-sec h3 {
      font-size: 18px;
      font-weight: 700;
      margin: 0 0 4px 0;
      color: var(--text);
    }
    .role-text {
      font-size: 12px;
      color: var(--muted);
      margin: 0;
      font-weight: 500;
    }
    .info-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-bottom: 24px;
    }
    .info-item {
      display: flex;
      gap: 12px;
      align-items: center;
    }
    .info-item mat-icon {
      color: var(--muted);
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    .label {
      font-size: 11px;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      display: block;
    }
    .info-item strong {
      font-size: 14.5px;
      color: var(--text);
    }
    .security-triggers {
      display: flex;
      flex-direction: column;
      gap: 10px;
      border-top: 1px solid var(--line);
      padding-top: 20px;
    }
    .trigger-btn {
      width: 100%;
      height: 44px;
      font-weight: 600;
      border-radius: 8px;
      justify-content: flex-start;
      display: inline-flex;
      align-items: center;
    }
    .action-panel {
      min-height: 380px;
    }
    .security-card {
      border-radius: 16px;
      border: 1px solid var(--line);
      box-shadow: var(--shadow);
      background: var(--surface);
    }
    .idle-card {
      border-radius: 16px;
      border: 1px dashed var(--line);
      background: var(--surface-soft);
      padding: 60px 24px;
      text-align: center;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 400px;
    }
    .idle-icon {
      font-size: 54px;
      width: 54px;
      height: 54px;
      color: var(--primary);
      opacity: 0.4;
      margin-bottom: 16px;
    }
    .idle-card h3 {
      font-size: 18px;
      font-weight: 700;
      margin: 0 0 8px 0;
    }
    .idle-card p {
      font-size: 13.5px;
      color: var(--muted);
      line-height: 1.6;
      max-width: 320px;
      margin: 0 auto;
    }
    .full-width {
      width: 100%;
      margin-bottom: 8px;
    }
    @media (max-width: 800px) {
      .profile-layout {
        grid-template-columns: 1fr;
      }
      .action-panel {
        min-height: auto;
        margin-top: 16px;
      }
    }
  `]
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
    newPin: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
    confirmNewPin: ['', Validators.required]
  });

  readonly forgotPinForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    accountNumber: ['', Validators.required],
    newPin: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
    confirmPin: ['', Validators.required]
  });

  ngOnInit() {
    this.api.profile().subscribe(profile => {
      this.profile = profile;
      this.forgotPinForm.patchValue({ email: profile.email, phone: profile.phone ?? '' });
    });
    this.api.accounts().subscribe(accounts => this.accounts = accounts);
  }

  setMode(m: 'password' | 'changePin' | 'forgotPin' | null) {
    this.mode = m;
    this.passwordForm.reset();
    this.changePinForm.reset();
    this.forgotPinForm.reset();
    if (this.profile) {
      this.forgotPinForm.patchValue({ email: this.profile.email, phone: this.profile.phone ?? '' });
    }
  }

  initials(name: string) {
    if (!name) return '';
    return name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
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
