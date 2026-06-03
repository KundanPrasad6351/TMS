import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Account } from '../../models/api.models';
import { BankingApiService } from '../../services/banking-api.service';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe, ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSnackBarModule],
  template: `
    <main class="page">
      <div class="page-header">
        <div><h1>Accounts</h1><p class="metric">Create, view, and unlink accounts with Transaction PIN verification</p></div>
        <button mat-flat-button color="primary" (click)="openCreate()">New Account</button>
      </div>

      <section class="account-grid">
        <mat-card *ngFor="let account of accounts">
          <mat-card-content>
            <p class="metric">{{ account.accountName }}</p>
            <h2>{{ account.accountType }}</h2>
            <p>{{ account.accountNumber }}</p>
            <strong>{{ account.balance | currency:'INR' }}</strong>
            <p>Status: {{ account.status }}</p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button color="warn" (click)="openUnlink(account)">Remove / Unlink</button>
          </mat-card-actions>
        </mat-card>
      </section>

      <div class="modal-backdrop" *ngIf="createOpen">
        <mat-card class="modal-card">
          <mat-card-header><mat-card-title>{{ createStep === 1 ? 'Account Information' : 'Transaction PIN Setup' }}</mat-card-title></mat-card-header>
          <mat-card-content>
            <form *ngIf="createStep === 1" [formGroup]="accountForm">
              <mat-form-field class="full-width"><mat-label>Account Name</mat-label><input matInput formControlName="accountName"></mat-form-field>
              <mat-form-field class="full-width"><mat-label>Account Type</mat-label><mat-select formControlName="accountType"><mat-option value="SAVINGS">Savings Account</mat-option><mat-option value="CURRENT">Current Account</mat-option></mat-select></mat-form-field>
              <mat-form-field class="full-width"><mat-label>14-Digit Account Number</mat-label><input matInput formControlName="accountNumber"></mat-form-field>
              <mat-form-field class="full-width"><mat-label>Confirm Account Number</mat-label><input matInput formControlName="confirmAccountNumber"></mat-form-field>
            </form>
            <form *ngIf="createStep === 2" [formGroup]="pinForm">
              <mat-form-field class="full-width"><mat-label>Set Transaction PIN</mat-label><input matInput type="password" formControlName="transactionPin"></mat-form-field>
              <mat-form-field class="full-width"><mat-label>Confirm Transaction PIN</mat-label><input matInput type="password" formControlName="confirmTransactionPin"></mat-form-field>
            </form>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button (click)="closeCreate()">Cancel</button>
            <button mat-flat-button color="primary" *ngIf="createStep === 1" [disabled]="accountForm.invalid" (click)="nextCreateStep()">Next</button>
            <button mat-flat-button color="primary" *ngIf="createStep === 2" [disabled]="pinForm.invalid" (click)="createAccount()">Create Account</button>
          </mat-card-actions>
        </mat-card>
      </div>

      <div class="modal-backdrop" *ngIf="unlinkAccount">
        <mat-card class="modal-card">
          <mat-card-header><mat-card-title>Verify Transaction PIN</mat-card-title></mat-card-header>
          <mat-card-content>
            <p>Enter the Transaction PIN for {{ unlinkAccount.accountNumber }}.</p>
            <form [formGroup]="unlinkForm">
              <mat-form-field class="full-width"><mat-label>Transaction PIN</mat-label><input matInput type="password" formControlName="transactionPin"></mat-form-field>
            </form>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button (click)="unlinkAccount = null">Cancel</button>
            <button mat-flat-button color="warn" [disabled]="unlinkForm.invalid" (click)="unlink()">Remove / Unlink</button>
          </mat-card-actions>
        </mat-card>
      </div>
    </main>
  `,
  styles: [`
    .account-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
    .modal-backdrop{position:fixed;inset:0;background:rgba(15,23,42,.38);display:grid;place-items:center;z-index:10;padding:16px}
    .modal-card{width:min(520px,100%)}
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
  readonly accountForm = this.fb.nonNullable.group({
    accountName: ['', Validators.required],
    accountType: ['SAVINGS' as 'SAVINGS' | 'CURRENT', Validators.required],
    accountNumber: ['', [Validators.required, Validators.pattern(/^\d{14}$/)]],
    confirmAccountNumber: ['', Validators.required]
  });
  readonly pinForm = this.fb.nonNullable.group({
    transactionPin: ['', [Validators.required, Validators.pattern(/^\d{4,6}$/)]],
    confirmTransactionPin: ['', Validators.required]
  });
  readonly unlinkForm = this.fb.nonNullable.group({ transactionPin: ['', Validators.required] });

  ngOnInit() { this.load(); }
  load() { this.api.accounts().subscribe(accounts => this.accounts = accounts); }
  openCreate() { this.createOpen = true; this.createStep = 1; }
  closeCreate() { this.createOpen = false; this.accountForm.reset(); this.pinForm.reset(); }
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
  openUnlink(account: Account) { this.unlinkAccount = account; this.unlinkForm.reset(); }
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
