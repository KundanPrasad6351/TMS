import { Component, OnInit, inject } from '@angular/core';
import { DatePipe, CurrencyPipe, NgFor, NgIf, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { Account, Transaction } from '../../models/api.models';
import { BankingApiService } from '../../services/banking-api.service';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, NgClass, FormsModule, DatePipe, CurrencyPipe, MatButtonModule, MatFormFieldModule, MatSelectModule, MatTableModule, MatIconModule],
  template: `
    <main class="page">
      <div class="page-header">
        <div>
          <h1>Transaction History</h1>
          <p class="metric">Search and view account statements, logs, and transfer summaries</p>
        </div>
        
        <mat-form-field appearance="outline" style="min-width: 260px;">
          <mat-label>Select Account</mat-label>
          <mat-select [(ngModel)]="selected" (selectionChange)="loadHistory()">
            <mat-option *ngFor="let a of accounts" [value]="a.accountNumber">
              {{ a.accountName }} ({{ formatAccountNumberShort(a.accountNumber) }})
            </mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <div class="table-card">
        <div class="table-wrap" *ngIf="transactions.length; else emptyLedger">
          <table mat-table [dataSource]="transactions" class="custom-table">
            
            <!-- Date Column -->
            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let t" style="white-space: nowrap;">
                <div class="date-cell">
                  <span class="main-date">{{ t.createdAt | date:'dd MMM yyyy' }}</span>
                  <span class="sub-time">{{ t.createdAt | date:'hh:mm a' }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Reference Column -->
            <ng-container matColumnDef="reference">
              <th mat-header-cell *matHeaderCellDef>Reference & Details</th>
              <td mat-cell *matCellDef="let t">
                <div class="desc-cell">
                  <span class="desc-text">{{ t.description || 'No Description' }}</span>
                  <div class="txn-detail-row">
                    <span class="ref-code">{{ t.reference }}</span>
                    <span class="detail-sep">•</span>
                    <span class="txn-accounts-detail">
                      <ng-container *ngIf="t.transactionType === 'DEPOSIT'">
                        Deposited to: <strong>{{ formatAccountNumberShort(t.destinationAccountNumber) }}</strong>
                      </ng-container>
                      <ng-container *ngIf="t.transactionType === 'WITHDRAWAL'">
                        Withdrawn from: <strong>{{ formatAccountNumberShort(t.sourceAccountNumber) }}</strong>
                      </ng-container>
                      <ng-container *ngIf="t.transactionType === 'TRANSFER'">
                        Transfer: <strong>{{ formatAccountNumberShort(t.sourceAccountNumber) }}</strong> ➔ <strong>{{ formatAccountNumberShort(t.destinationAccountNumber) }}</strong>
                      </ng-container>
                    </span>
                  </div>
                </div>
              </td>
            </ng-container>

            <!-- Type Column -->
            <ng-container matColumnDef="type">
              <th mat-header-cell *matHeaderCellDef>Type</th>
              <td mat-cell *matCellDef="let t">
                <div class="type-indicator" [ngClass]="t.transactionType.toLowerCase()">
                  <mat-icon>{{ t.transactionType === 'DEPOSIT' ? 'arrow_downward' : 'arrow_upward' }}</mat-icon>
                  <span>{{ t.transactionType }}</span>
                </div>
              </td>
            </ng-container>

            <!-- Amount Column -->
            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef style="text-align: right;">Amount</th>
              <td mat-cell *matCellDef="let t" [ngClass]="amountClass(t)" class="amount-cell">
                <strong>
                  {{ t.transactionType === 'DEPOSIT' ? '+' : '-' }}
                  {{ t.amount | currency:'INR' }}
                </strong>
              </td>
            </ng-container>

            <!-- Status Column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef style="text-align: center;">Status</th>
              <td mat-cell *matCellDef="let t" style="text-align: center;">
                <span class="status-badge" [ngClass]="t.status.toLowerCase()">{{ t.status }}</span>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;" class="table-row"></tr>
          </table>
        </div>
        
        <ng-template #emptyLedger>
          <div class="empty-state">
            <mat-icon class="empty-icon">receipt</mat-icon>
            <h3>No Transactions Yet</h3>
            <p>Any deposit, withdrawal, or transfer associated with this account will appear here.</p>
          </div>
        </ng-template>
      </div>
    </main>
  `,
  styles: [`
    .table-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 20px;
      box-shadow: var(--shadow);
      overflow: hidden;
    }
    .custom-table {
      width: 100%;
      background: transparent;
      border-collapse: collapse;
    }
    .custom-table th {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--muted);
      padding: 16px 24px;
      border-bottom: 2px solid var(--line);
      background: var(--surface-soft);
    }
    .custom-table td {
      padding: 18px 24px;
      border-bottom: 1px solid var(--line);
      font-size: 14px;
      color: var(--text);
    }
    .table-row {
      transition: background-color 0.2s ease;
    }
    .table-row:hover {
      background-color: var(--surface-soft);
    }
    .date-cell {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .main-date {
      font-weight: 600;
    }
    .sub-time {
      font-size: 12px;
      color: var(--muted);
    }
    .desc-cell {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .desc-text {
      font-weight: 600;
    }
    .ref-code {
      font-size: 11px;
      font-family: monospace;
      color: var(--muted);
      letter-spacing: 0.5px;
    }
    .txn-detail-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      font-size: 11.5px;
      color: var(--muted);
      margin-top: 2px;
    }
    .detail-sep {
      color: var(--line);
    }
    .txn-accounts-detail {
      font-family: system-ui, sans-serif;
    }
    .txn-accounts-detail strong {
      color: var(--text);
      font-weight: 600;
    }
    .type-indicator {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 8px;
    }
    .type-indicator mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }
    .type-indicator.deposit {
      background: rgba(16, 185, 129, 0.1);
      color: var(--positive);
    }
    .type-indicator.withdraw, .type-indicator.transfer {
      background: rgba(239, 68, 68, 0.1);
      color: var(--danger);
    }
    .amount-cell {
      text-align: right;
    }
    .amount-cell strong {
      font-size: 15px;
    }
    .credit {
      color: var(--positive);
    }
    .debit {
      color: var(--danger);
    }
    .status-badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 20px;
      text-transform: uppercase;
    }
    .status-badge.success {
      background: rgba(16, 185, 129, 0.12);
      color: var(--positive);
    }
    .status-badge.failed {
      background: rgba(239, 68, 68, 0.12);
      color: var(--danger);
    }
    .status-badge.pending {
      background: rgba(245, 158, 11, 0.12);
      color: var(--warning);
    }
    .empty-state {
      padding: 60px 24px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .empty-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--muted);
      opacity: 0.5;
    }
    .empty-state h3 {
      font-size: 18px;
      font-weight: 700;
      margin: 0;
    }
    .empty-state p {
      font-size: 14px;
      color: var(--muted);
      max-width: 360px;
      margin: 0;
    }
  `]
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

  formatAccountNumberShort(num: string) {
    if (!num) return '';
    return '•••• ' + num.substring(num.length - 4);
  }

  loadHistory() {
    if (this.selected) {
      this.api.history(this.selected).subscribe(transactions => this.transactions = transactions);
    }
  }

  amountClass(tx: Transaction) {
    return tx.transactionType === 'DEPOSIT' ? 'credit' : 'debit';
  }
}
