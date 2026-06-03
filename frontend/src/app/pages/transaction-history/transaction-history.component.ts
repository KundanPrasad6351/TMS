import { Component, OnInit, inject } from '@angular/core';
import { DatePipe, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { Account, Transaction } from '../../models/api.models';
import { BankingApiService } from '../../services/banking-api.service';

@Component({
  standalone: true,
  imports: [NgFor, FormsModule, DatePipe, MatButtonModule, MatFormFieldModule, MatSelectModule, MatTableModule],
  template: `
    <main class="page">
      <div class="page-header">
        <div><h1>Transaction History</h1><p class="metric">Account statements with pagination-ready API support</p></div>
        <mat-form-field>
          <mat-label>Account</mat-label>
          <mat-select [(ngModel)]="selected" (selectionChange)="loadHistory()">
            <mat-option *ngFor="let a of accounts" [value]="a.accountNumber">{{ a.accountNumber }}</mat-option>
          </mat-select>
        </mat-form-field>
      </div>
      <div class="table-wrap">
        <table mat-table [dataSource]="transactions">
          <ng-container matColumnDef="date"><th mat-header-cell *matHeaderCellDef>Date</th><td mat-cell *matCellDef="let t">{{ t.createdAt | date:'medium' }}</td></ng-container>
          <ng-container matColumnDef="reference"><th mat-header-cell *matHeaderCellDef>Reference</th><td mat-cell *matCellDef="let t">{{ t.reference }}</td></ng-container>
          <ng-container matColumnDef="type"><th mat-header-cell *matHeaderCellDef>Type</th><td mat-cell *matCellDef="let t">{{ t.transactionType }}</td></ng-container>
          <ng-container matColumnDef="amount"><th mat-header-cell *matHeaderCellDef>Amount</th><td mat-cell *matCellDef="let t">{{ t.currency }} {{ t.amount }}</td></ng-container>
          <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th><td mat-cell *matCellDef="let t">{{ t.status }}</td></ng-container>
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
        </table>
      </div>
    </main>
  `
})
export class TransactionHistoryComponent implements OnInit {
  private readonly api = inject(BankingApiService);
  accounts: Account[] = [];
  transactions: Transaction[] = [];
  selected = '';
  columns = ['date', 'reference', 'type', 'amount', 'status'];

  ngOnInit() {
    this.api.accounts().subscribe(accounts => {
      this.accounts = accounts;
      this.selected = accounts[0]?.accountNumber ?? '';
      this.loadHistory();
    });
  }

  loadHistory() {
    if (this.selected) {
      this.api.history(this.selected).subscribe(transactions => this.transactions = transactions);
    }
  }
}
