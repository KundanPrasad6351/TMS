import { NgFor, NgIf } from '@angular/common';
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
  imports: [NgFor, NgIf, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatSnackBarModule],
  template: `
    <main class="page">
      <div class="page-header"><div><h1>Deposit / Withdraw</h1><p class="metric">Select account, amount, description, then verify with Transaction PIN</p></div></div>
      <mat-card>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="openPinModal()">
            <mat-form-field class="full-width"><mat-label>Operation</mat-label><mat-select formControlName="operation"><mat-option value="deposit">Deposit</mat-option><mat-option value="withdraw">Withdraw</mat-option></mat-select></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Account</mat-label><mat-select formControlName="accountNumber"><mat-option *ngFor="let a of accounts" [value]="a.accountNumber">{{ a.accountName }} - {{ a.accountNumber }}</mat-option></mat-select></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Amount</mat-label><input matInput type="number" formControlName="amount"></mat-form-field>
            <mat-form-field class="full-width"><mat-label>Description</mat-label><input matInput formControlName="description"></mat-form-field>
            <button mat-flat-button color="primary" [disabled]="form.invalid">Next</button>
          </form>
        </mat-card-content>
      </mat-card>

      <div class="modal-backdrop" *ngIf="pinOpen">
        <mat-card class="modal-card">
          <mat-card-header><mat-card-title>Verify Transaction PIN</mat-card-title></mat-card-header>
          <mat-card-content>
            <form [formGroup]="pinForm">
              <mat-form-field class="full-width"><mat-label>Transaction PIN</mat-label><input matInput type="password" formControlName="transactionPin"></mat-form-field>
            </form>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button (click)="pinOpen = false">Cancel</button>
            <button mat-flat-button color="primary" [disabled]="pinForm.invalid" (click)="submit()">Confirm</button>
          </mat-card-actions>
        </mat-card>
      </div>
    </main>
  `,
  styles: [`.modal-backdrop{position:fixed;inset:0;background:rgba(15,23,42,.38);display:grid;place-items:center;z-index:10;padding:16px}.modal-card{width:min(480px,100%)}`]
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
  readonly pinForm = this.fb.nonNullable.group({ transactionPin: ['', Validators.required] });

  ngOnInit() { this.api.accounts().subscribe(accounts => this.accounts = accounts.filter(account => account.status === 'ACTIVE')); }
  openPinModal() { this.pinOpen = true; this.pinForm.reset(); }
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
      },
      error: err => this.snack.open(err.error?.message ?? 'Transaction failed', 'Close', { duration: 3500 })
    });
  }
}
