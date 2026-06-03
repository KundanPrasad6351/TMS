import { CurrencyPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { Account } from '../../models/api.models';
import { BankingApiService } from '../../services/banking-api.service';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, NgClass, CurrencyPipe, ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule, MatIconModule],
  template: `
    <main class="page">
      <div class="page-header">
        <div>
          <h1>Accounts</h1>
          <p class="metric">Create, view, and unlink accounts with Transaction PIN verification</p>
        </div>
        <button mat-flat-button color="primary" (click)="openCreate()">
          <mat-icon>add</mat-icon> New Account
        </button>
      </div>

      <section class="account-grid">
        <div class="bank-card" *ngFor="let account of accounts">
          <div class="card-glow"></div>
          <div class="card-header">
            <div class="card-type">
              <mat-icon>{{ account.accountType === 'SAVINGS' ? 'savings' : 'business_center' }}</mat-icon>
              <span>{{ account.accountType === 'SAVINGS' ? 'Savings Account' : 'Current Account' }}</span>
            </div>
            <span class="status-badge" [ngClass]="account.status.toLowerCase()">{{ account.status }}</span>
          </div>
          
          <div class="card-holder">
            <span class="label">ACCOUNT HOLDER</span>
            <span class="val">{{ account.accountName }}</span>
          </div>

          <div class="card-number">
            {{ formatAccountNumber(account.accountNumber) }}
          </div>

          <div class="card-footer">
            <div class="balance-sec">
              <span class="label">AVAILABLE BALANCE</span>
              <div class="balance-val">
                <strong *ngIf="showBalance[account.accountNumber]; else maskedBalance">
                  {{ account.balance | currency:'INR' }}
                </strong>
                <ng-template #maskedBalance><strong>₹••••••</strong></ng-template>
                <button mat-icon-button (click)="toggleBalance(account.accountNumber)" class="eye-btn" aria-label="Toggle balance visibility">
                  <mat-icon>{{ showBalance[account.accountNumber] ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
            </div>
            <button mat-stroked-button color="warn" class="unlink-btn" (click)="openUnlink(account)">
              <mat-icon>link_off</mat-icon> Unlink
            </button>
          </div>
        </div>
      </section>

      <!-- Create Account Modal -->
      <div class="modal-backdrop" *ngIf="createOpen">
        <mat-card class="modal-card">
          <mat-card-header>
            <mat-card-title>{{ createStep === 1 ? 'Account Information' : 'Transaction PIN Setup' }}</mat-card-title>
          </mat-card-header>
          <mat-card-content style="padding-top: 16px;">
            <form *ngIf="createStep === 1" [formGroup]="accountForm">
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Account Name</mat-label>
                <input matInput formControlName="accountName" placeholder="e.g. Savings Primary">
              </mat-form-field>
              
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Account Type</mat-label>
                <mat-select formControlName="accountType">
                  <mat-option value="SAVINGS">Savings Account</mat-option>
                  <mat-option value="CURRENT">Current Account</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field class="full-width" appearance="outline">
                <mat-label>14-Digit Account Number</mat-label>
                <input matInput formControlName="accountNumber" maxlength="14" placeholder="Enter 14 digits">
                <mat-error *ngIf="accountForm.get('accountNumber')?.hasError('pattern')">Account number must be exactly 14 digits</mat-error>
              </mat-form-field>

              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Confirm Account Number</mat-label>
                <input matInput formControlName="confirmAccountNumber" maxlength="14" placeholder="Re-enter 14 digits">
              </mat-form-field>
            </form>

            <form *ngIf="createStep === 2" [formGroup]="pinForm">
              <p class="pin-hint">Choose a 4-digit PIN for confirming transaction requests.</p>
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Set Transaction PIN (4 digits)</mat-label>
                <input matInput type="password" formControlName="transactionPin" maxlength="4" inputmode="numeric" placeholder="••••">
                <mat-error *ngIf="pinForm.get('transactionPin')?.hasError('pattern')">PIN must be exactly 4 digits</mat-error>
              </mat-form-field>

              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Confirm Transaction PIN</mat-label>
                <input matInput type="password" formControlName="confirmTransactionPin" maxlength="4" inputmode="numeric" placeholder="••••">
              </mat-form-field>
            </form>
          </mat-card-content>
          <mat-card-actions style="justify-content: flex-end; gap: 8px; padding: 16px;">
            <button mat-button (click)="closeCreate()">Cancel</button>
            <button mat-flat-button color="primary" *ngIf="createStep === 1" [disabled]="accountForm.invalid" (click)="nextCreateStep()">Next</button>
            <button mat-flat-button color="primary" *ngIf="createStep === 2" [disabled]="pinForm.invalid" (click)="createAccount()">Create Account</button>
          </mat-card-actions>
        </mat-card>
      </div>

      <!-- Unlink Verification Modal -->
      <div class="modal-backdrop" *ngIf="unlinkAccount">
        <mat-card class="modal-card">
          <mat-card-header>
            <mat-card-title>Verify Transaction PIN</mat-card-title>
          </mat-card-header>
          <mat-card-content style="padding-top: 16px;">
            <p style="margin-bottom: 16px;">Enter the 4-digit Transaction PIN to confirm removal of account <strong>{{ formatAccountNumber(unlinkAccount.accountNumber) }}</strong>.</p>
            <form [formGroup]="unlinkForm">
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Transaction PIN</mat-label>
                <input matInput type="password" formControlName="transactionPin" maxlength="4" inputmode="numeric" placeholder="••••">
                <mat-error *ngIf="unlinkForm.get('transactionPin')?.hasError('pattern')">PIN must be exactly 4 digits</mat-error>
              </mat-form-field>
            </form>
          </mat-card-content>
          <mat-card-actions style="justify-content: flex-end; gap: 8px; padding: 16px;">
            <button mat-button (click)="unlinkAccount = null">Cancel</button>
            <button mat-flat-button color="warn" [disabled]="unlinkForm.invalid" (click)="unlink()">Remove / Unlink</button>
          </mat-card-actions>
        </mat-card>
      </div>
    </main>
  `,
  styles: [`
    .account-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 20px;
      margin-top: 10px;
    }
    .bank-card {
      position: relative;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 20px;
      padding: 24px;
      overflow: hidden;
      box-shadow: var(--shadow);
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .bank-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 30px rgba(0, 0, 0, 0.08);
      border-color: var(--primary);
    }
    .card-glow {
      position: absolute;
      top: -50%;
      right: -50%;
      width: 150px;
      height: 150px;
      background: radial-gradient(circle, var(--primary-soft) 0%, transparent 70%);
      opacity: 0.5;
      pointer-events: none;
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .card-type {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--text);
      font-weight: 600;
      font-size: 15px;
    }
    .card-type mat-icon {
      color: var(--primary);
    }
    .status-badge {
      font-size: 11px;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .status-badge.active {
      background: rgba(16, 185, 129, 0.12);
      color: var(--positive);
    }
    .status-badge.closed {
      background: rgba(239, 68, 68, 0.12);
      color: var(--danger);
    }
    .label {
      font-size: 10px;
      color: var(--muted);
      letter-spacing: 1px;
      text-transform: uppercase;
      display: block;
      margin-bottom: 4px;
    }
    .val {
      font-size: 15px;
      font-weight: 600;
      color: var(--text);
    }
    .card-number {
      font-family: monospace;
      font-size: 18px;
      letter-spacing: 2px;
      color: var(--text);
      padding: 8px 0;
      border-bottom: 1px dashed var(--line);
    }
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 4px;
    }
    .balance-sec {
      display: flex;
      flex-direction: column;
    }
    .balance-val {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-top: 2px;
    }
    .balance-val strong {
      font-size: 20px;
      font-weight: 700;
      color: var(--text);
    }
    .eye-btn {
      width: 32px;
      height: 32px;
      line-height: 32px;
      display: grid;
      place-items: center;
      color: var(--muted);
    }
    .eye-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .unlink-btn {
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .unlink-btn mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      margin: 0;
    }
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(8px);
      display: grid;
      place-items: center;
      z-index: 10;
      padding: 16px;
    }
    .modal-card {
      width: min(520px, 100%);
      border-radius: 20px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      border: 1px solid var(--line);
      background: var(--surface);
      overflow: hidden;
    }
    .pin-hint {
      color: var(--muted);
      margin-bottom: 16px;
      font-size: 14px;
    }
  `]
})
export class AccountManagementComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(BankingApiService);
  private readonly snack = inject(MatSnackBar);
  accounts: Account[] = [];
  createOpen = false;
  createStep = 1;
  unlinkAccount: Account | null = null;
  
  // State for toggling balance visibility per account
  showBalance: { [key: string]: boolean } = {};

  readonly accountForm = this.fb.nonNullable.group({
    accountName: ['', Validators.required],
    accountType: ['SAVINGS' as 'SAVINGS' | 'CURRENT', Validators.required],
    accountNumber: ['', [Validators.required, Validators.pattern(/^\d{14}$/)]],
    confirmAccountNumber: ['', Validators.required]
  });
  
  readonly pinForm = this.fb.nonNullable.group({
    transactionPin: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
    confirmTransactionPin: ['', Validators.required]
  });
  
  readonly unlinkForm = this.fb.nonNullable.group({ 
    transactionPin: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]] 
  });

  ngOnInit() { this.load(); }
  
  load() { 
    this.api.accounts().subscribe(accounts => {
      this.accounts = accounts;
    }); 
  }
  
  toggleBalance(accountNumber: string) {
    this.showBalance[accountNumber] = !this.showBalance[accountNumber];
  }

  formatAccountNumber(num: string) {
    if (!num) return '';
    return num.replace(/(\d{4})(\d{4})(\d{4})(\d{2})/, '$1 •••• •••• $4');
  }

  openCreate() { this.createOpen = true; this.createStep = 1; }
  
  closeCreate() { 
    this.createOpen = false; 
    this.accountForm.reset(); 
    this.pinForm.reset(); 
  }
  
  nextCreateStep() {
    const v = this.accountForm.getRawValue();
    if (v.accountNumber !== v.confirmAccountNumber) {
      this.snack.open('Account numbers must match', 'Close', { duration: 2500 });
      return;
    }
    this.createStep = 2;
  }
  
  createAccount() {
    const account = this.accountForm.getRawValue();
    const pin = this.pinForm.getRawValue();
    if (pin.transactionPin !== pin.confirmTransactionPin) {
      this.snack.open('PIN entries must match', 'Close', { duration: 2500 });
      return;
    }
    this.api.createAccount({ ...account, ...pin }).subscribe({
      next: created => {
        this.accounts = [created, ...this.accounts];
        this.closeCreate();
        this.snack.open('Account created', 'Close', { duration: 2500 });
      },
      error: err => this.snack.open(err.error?.message ?? 'Account creation failed', 'Close', { duration: 3500 })
    });
  }
  
  openUnlink(account: Account) { 
    this.unlinkAccount = account; 
    this.unlinkForm.reset(); 
  }
  
  unlink() {
    if (!this.unlinkAccount) return;
    this.api.unlinkAccount(this.unlinkAccount.accountNumber, this.unlinkForm.getRawValue().transactionPin).subscribe({
      next: updated => {
        this.accounts = this.accounts.map(account => account.id === updated.id ? updated : account);
        this.unlinkAccount = null;
        this.snack.open('Account unlinked', 'Close', { duration: 2500 });
      },
      error: err => this.snack.open(err.error?.message ?? 'PIN verification failed', 'Close', { duration: 3500 })
    });
  }
}
