import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Account } from '../../models/api.models';
import { BankingApiService } from '../../services/banking-api.service';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatSnackBarModule, MatIconModule],
  template: `
    <main class="page">
      <div class="page-header">
        <div>
          <h1>Deposit / Withdraw</h1>
          <p class="metric">Select an account, enter transaction details, and authorize with your 4-digit PIN</p>
        </div>
      </div>

      <div class="transaction-container">
        <!-- Main Form Card -->
        <mat-card class="form-panel">
          <mat-card-content style="padding: 16px 20px;">
            <form [formGroup]="form" (ngSubmit)="openPinModal()">
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Operation Type</mat-label>
                <mat-select formControlName="operation">
                  <mat-option value="deposit">Deposit Funds</mat-option>
                  <mat-option value="withdraw">Withdraw Funds</mat-option>
                </mat-select>
              </mat-form-field>
              
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Select Account</mat-label>
                <mat-select formControlName="accountNumber">
                  <mat-option *ngFor="let a of accounts" [value]="a.accountNumber">
                    {{ a.accountName }} ({{ formatAccountNumberShort(a.accountNumber) }})
                  </mat-option>
                </mat-select>
              </mat-form-field>

              <!-- Dynamic Balance Indicator -->
              <div class="balance-card" *ngIf="selectedAccount">
                <div style="display: flex; flex-direction: column;">
                  <span class="label">CURRENT BALANCE</span>
                  <strong>{{ selectedAccount.balance | currency:'INR' }}</strong>
                </div>
                <div class="card-icon">
                  <mat-icon>account_balance_wallet</mat-icon>
                </div>
              </div>

              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Transaction Amount (₹)</mat-label>
                <mat-icon matPrefix>payments</mat-icon>
                <input matInput type="number" formControlName="amount" placeholder="0.00" min="1">
                <mat-error *ngIf="form.get('amount')?.hasError('min')">Amount must be greater than 0</mat-error>
              </mat-form-field>

              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Description / Memo</mat-label>
                <mat-icon matPrefix>description</mat-icon>
                <input matInput formControlName="description" placeholder="e.g. Utility Payment, Monthly Savings">
              </mat-form-field>

              <button mat-flat-button color="primary" class="full-width submit-btn" [disabled]="form.invalid">
                Continue <mat-icon>navigate_next</mat-icon>
              </button>
            </form>
          </mat-card-content>
        </mat-card>

        <!-- Sidebar Information Card -->
        <mat-card class="info-panel">
          <mat-card-header>
            <mat-card-title style="font-size: 16px; font-weight: 700; color: var(--text);">Safe Banking Checklist</mat-card-title>
          </mat-card-header>
          <mat-card-content style="padding: 16px; font-size: 13.5px; color: var(--muted); line-height: 1.6;">
            <ul style="padding-left: 20px; margin: 0; display: flex; flex-direction: column; gap: 12px;">
              <li><strong>Verify Account:</strong> Check the account name and balance details before initiating requests.</li>
              <li><strong>Transaction Limits:</strong> Ensure transactions align with your bank account settings.</li>
              <li><strong>PIN Confidentiality:</strong> Never share your 4-digit transaction validation code.</li>
              <li><strong>Description:</strong> Adding a description helps trace and identify transactions in your statements.</li>
            </ul>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- PIN Verification Dialog -->
      <div class="modal-backdrop" *ngIf="pinOpen">
        <mat-card class="modal-card">
          <mat-card-header>
            <mat-card-title>Enter Transaction PIN</mat-card-title>
          </mat-card-header>
          <mat-card-content style="padding-top: 16px;">
            <p style="margin-bottom: 16px; font-size: 14px; color: var(--muted);">
              Please enter your 4-digit PIN to authorize the <strong>{{ (form.value.operation || '').toUpperCase() }}</strong> of <strong>{{ form.value.amount | currency:'INR' }}</strong>.
            </p>
            <form [formGroup]="pinForm">
              <mat-form-field class="full-width" appearance="outline">
                <mat-label>Transaction PIN</mat-label>
                <input matInput type="password" formControlName="transactionPin" maxlength="4" inputmode="numeric" placeholder="••••">
                <mat-error *ngIf="pinForm.get('transactionPin')?.hasError('pattern')">PIN must be exactly 4 digits</mat-error>
              </mat-form-field>
            </form>
          </mat-card-content>
          <mat-card-actions style="justify-content: flex-end; gap: 8px; padding: 16px;">
            <button mat-button (click)="pinOpen = false">Cancel</button>
            <button mat-flat-button color="primary" [disabled]="pinForm.invalid" (click)="submit()">Confirm</button>
          </mat-card-actions>
        </mat-card>
      </div>
    </main>
  `,
  styles: [`
    .transaction-container {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 24px;
      align-items: start;
    }
    .form-panel {
      border-radius: 16px;
      border: 1px solid var(--line);
      box-shadow: var(--shadow);
    }
    .info-panel {
      border-radius: 16px;
      border: 1px solid var(--line);
      background: var(--surface-soft);
      box-shadow: var(--shadow);
    }
    .full-width {
      width: 100%;
      margin-bottom: 8px;
    }
    .balance-card {
      background: var(--primary-soft);
      border: 1px solid color-mix(in srgb, var(--primary) 20%, transparent);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .balance-card strong {
      font-size: 24px;
      color: var(--primary);
      font-weight: 700;
      margin-top: 4px;
    }
    .balance-card .label {
      font-size: 10px;
      color: var(--muted);
      letter-spacing: 0.5px;
      font-weight: 600;
    }
    .card-icon {
      color: var(--primary);
      opacity: 0.8;
    }
    .card-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }
    .submit-btn {
      height: 48px;
      font-weight: 600;
      border-radius: 10px;
      margin-top: 8px;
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
      width: min(480px, 100%);
      border-radius: 20px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      border: 1px solid var(--line);
      background: var(--surface);
      overflow: hidden;
    }
    @media (max-width: 800px) {
      .transaction-container {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class TransactionsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(BankingApiService);
  private readonly snack = inject(MatSnackBar);
  accounts: Account[] = [];
  pinOpen = false;

  readonly form = this.fb.nonNullable.group({
    operation: ['deposit', Validators.required],
    accountNumber: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(1)]],
    description: ['']
  });

  readonly pinForm = this.fb.nonNullable.group({ 
    transactionPin: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]] 
  });

  get selectedAccount() {
    const accNum = this.form.value.accountNumber;
    return this.accounts.find(a => a.accountNumber === accNum);
  }

  ngOnInit() { 
    this.api.accounts().subscribe(accounts => this.accounts = accounts.filter(account => account.status === 'ACTIVE')); 
  }

  formatAccountNumberShort(num: string) {
    if (!num) return '';
    return '•••• ' + num.substring(num.length - 4);
  }

  openPinModal() { 
    this.pinOpen = true; 
    this.pinForm.reset(); 
  }

  submit() {
    const v = this.form.getRawValue();
    const pin = this.pinForm.getRawValue().transactionPin;
    const call = v.operation === 'deposit'
      ? this.api.deposit(v.accountNumber, v.amount, v.description, pin)
      : this.api.withdraw(v.accountNumber, v.amount, v.description, pin);
    
    call.subscribe({
      next: tx => {
        this.pinOpen = false;
        this.snack.open(`${tx.transactionType} completed: ${tx.reference}`, 'Close', { duration: 3500 });
        this.form.patchValue({ amount: 0, description: '' });
        // Reload accounts to fetch updated balances
        this.api.accounts().subscribe(accounts => this.accounts = accounts.filter(account => account.status === 'ACTIVE'));
      },
      error: err => this.snack.open(err.error?.message ?? 'Transaction failed', 'Close', { duration: 3500 })
    });
  }
}
