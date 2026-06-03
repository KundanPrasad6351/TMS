import { CurrencyPipe, DatePipe, DecimalPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { BaseChartDirective } from 'ng2-charts';
import { ChartOptions } from 'chart.js';
import { Account, Transaction } from '../../models/api.models';
import { BankingApiService } from '../../services/banking-api.service';

@Component({
  standalone: true,
  imports: [NgIf, NgFor, NgClass, CurrencyPipe, DatePipe, DecimalPipe, RouterLink, MatButtonModule, MatCardModule, MatIconModule, BaseChartDirective],
  template: `
    <main class="page">
      <div class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p class="metric">Welcome back! Here is an overview of your accounts and recent transactions.</p>
        </div>
      </div>

      <!-- Metric Summary Cards -->
      <section class="summary-grid">
        <div class="summary-card primary">
          <div class="card-icon"><mat-icon>account_balance_wallet</mat-icon></div>
          <div class="card-content">
            <span class="label">Total Balance</span>
            <strong>{{ totalBalance | currency:'INR' }}</strong>
          </div>
        </div>
        
        <div class="summary-card success">
          <div class="card-icon"><mat-icon>account_balance</mat-icon></div>
          <div class="card-content">
            <span class="label">Active Accounts</span>
            <strong>{{ totalAccounts }}</strong>
          </div>
        </div>

        <div class="summary-card warning">
          <div class="card-icon"><mat-icon>payments</mat-icon></div>
          <div class="card-content">
            <span class="label">Monthly Spending</span>
            <strong>{{ monthlySpending | currency:'INR' }}</strong>
          </div>
        </div>

        <div class="summary-card info">
          <div class="card-icon"><mat-icon>receipt_long</mat-icon></div>
          <div class="card-content">
            <span class="label">Transactions</span>
            <strong>{{ transactions.length }}</strong>
          </div>
        </div>
      </section>

      <!-- Quick Action Shortcuts -->
      <div class="quick-actions-bar">
        <a mat-flat-button color="primary" routerLink="/transfer">
          <mat-icon>swap_horiz</mat-icon> Transfer Money
        </a>
        <a mat-stroked-button routerLink="/transactions">
          <mat-icon>add_card</mat-icon> Deposit Funds
        </a>
        <a mat-stroked-button routerLink="/transactions">
          <mat-icon>payments</mat-icon> Withdraw Funds
        </a>
      </div>

      <!-- Main Columns -->
      <section class="dashboard-grid">
        <!-- Balance Chart -->
        <mat-card class="dashboard-card">
          <mat-card-header>
            <mat-card-title>Current Balance Overview</mat-card-title>
          </mat-card-header>
          <mat-card-content style="padding-top: 16px;">
            <div class="chart-wrap" *ngIf="accounts.length; else emptyAccounts">
              <canvas baseChart [data]="chartData" [options]="chartOptions" [type]="'doughnut'"></canvas>
              <div class="chart-center">
                <span>Total</span>
                <strong>{{ totalBalance | currency:'INR':'symbol':'1.0-0' }}</strong>
              </div>
            </div>
            <ng-template #emptyAccounts>
              <div class="empty-placeholder">
                <p class="metric">No active accounts available.</p>
              </div>
            </ng-template>
          </mat-card-content>
        </mat-card>

        <!-- Account Summaries -->
        <mat-card class="dashboard-card">
          <mat-card-header>
            <mat-card-title>Account Summaries</mat-card-title>
          </mat-card-header>
          <mat-card-content style="padding-top: 16px;">
            <div class="account-list" *ngIf="accounts.length; else emptyAccounts">
              <div class="account-item" *ngFor="let account of accounts">
                <div class="acc-info">
                  <div class="acc-icon-wrap" [ngClass]="account.accountType.toLowerCase()">
                    <mat-icon>{{ account.accountType === 'SAVINGS' ? 'savings' : 'business_center' }}</mat-icon>
                  </div>
                  <div>
                    <strong>{{ account.accountName }}</strong>
                    <span>{{ account.accountType === 'SAVINGS' ? 'Savings' : 'Current' }} • {{ formatAccountNumberShort(account.accountNumber) }}</span>
                  </div>
                </div>
                <div class="acc-balance">
                  <strong>{{ account.balance | currency:'INR' }}</strong>
                  <span class="status-dot" [ngClass]="account.status.toLowerCase()">{{ account.status }}</span>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </section>

      <!-- Recent Transactions -->
      <mat-card class="dashboard-card transactions-card">
        <mat-card-header>
          <mat-card-title>Recent Ledger Activity</mat-card-title>
        </mat-card-header>
        <mat-card-content style="padding: 16px 0 8px 0;">
          <div class="tx-list" *ngIf="transactions.length; else emptyTx">
            <div class="tx-item" *ngFor="let tx of transactions">
              <div class="tx-left">
                <div class="tx-direction-icon" [ngClass]="tx.transactionType.toLowerCase()">
                  <mat-icon>{{ tx.transactionType === 'DEPOSIT' ? 'arrow_downward' : 'arrow_upward' }}</mat-icon>
                </div>
                <div class="tx-info">
                  <strong>{{ tx.description || 'Transaction' }}</strong>
                  <div class="tx-meta-row">
                    <span class="tx-date">{{ tx.createdAt | date:'dd MMM yyyy, hh:mm a' }}</span>
                    <span class="meta-sep">•</span>
                    <span class="tx-ref">{{ tx.reference }}</span>
                    <span class="meta-sep">•</span>
                    <span class="tx-acc-details">
                      <ng-container *ngIf="tx.transactionType === 'DEPOSIT'">
                        Deposited to: <strong>{{ formatAccountNumberShort(tx.destinationAccountNumber) }}</strong>
                      </ng-container>
                      <ng-container *ngIf="tx.transactionType === 'WITHDRAWAL'">
                        Withdrawn from: <strong>{{ formatAccountNumberShort(tx.sourceAccountNumber) }}</strong>
                      </ng-container>
                      <ng-container *ngIf="tx.transactionType === 'TRANSFER'">
                        Transfer: <strong>{{ formatAccountNumberShort(tx.sourceAccountNumber) }}</strong> ➔ <strong>{{ formatAccountNumberShort(tx.destinationAccountNumber) }}</strong>
                      </ng-container>
                    </span>
                  </div>
                </div>
              </div>
              <div class="tx-right">
                <strong [ngClass]="amountClass(tx)" class="tx-amount">
                  {{ tx.transactionType === 'DEPOSIT' ? '+' : '-' }}
                  {{ tx.amount | currency:'INR' }}
                </strong>
                <span class="status-badge" [ngClass]="tx.status.toLowerCase()">{{ tx.status }}</span>
              </div>
            </div>
          </div>
          
          <ng-template #emptyTx>
            <div class="empty-placeholder" style="text-align: center; padding: 32px 16px;">
              <p class="metric">No recent transaction history found.</p>
            </div>
          </ng-template>
        </mat-card-content>
      </mat-card>
    </main>
  `,
  styles: [`
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }
    .summary-card {
      position: relative;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: var(--shadow);
      overflow: hidden;
      transition: transform 0.2s ease, border-color 0.2s ease;
    }
    .summary-card:hover {
      transform: translateY(-2px);
    }
    .summary-card.primary { border-left: 4px solid var(--primary); }
    .summary-card.success { border-left: 4px solid var(--positive); }
    .summary-card.warning { border-left: 4px solid var(--warning); }
    .summary-card.info { border-left: 4px solid #6366f1; }
    
    .card-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: grid;
      place-items: center;
      background: var(--surface-soft);
      color: var(--muted);
    }
    .summary-card.primary .card-icon { color: var(--primary); background: var(--primary-soft); }
    .summary-card.success .card-icon { color: var(--positive); background: rgba(16, 185, 129, 0.1); }
    .summary-card.warning .card-icon { color: var(--warning); background: rgba(245, 158, 11, 0.1); }
    .summary-card.info .card-icon { color: #6366f1; background: rgba(99, 102, 241, 0.1); }
    
    .card-content {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .card-content .label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--muted);
    }
    .card-content strong {
      font-size: 22px;
      font-weight: 700;
      color: var(--text);
    }

    .quick-actions-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 24px;
    }
    .quick-actions-bar a {
      height: 42px;
      font-weight: 600;
      border-radius: 8px;
    }

    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 24px;
    }
    .dashboard-card {
      border-radius: 16px;
      border: 1px solid var(--line);
      box-shadow: var(--shadow);
    }
    .chart-wrap {
      position: relative;
      width: min(280px, 100%);
      margin: 0 auto;
    }
    .chart-center {
      position: absolute;
      inset: 50% auto auto 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      pointer-events: none;
    }
    .chart-center span {
      display: block;
      color: var(--muted);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .chart-center strong {
      font-size: 18px;
      color: var(--text);
    }

    .account-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .account-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border: 1px solid var(--line);
      border-radius: 12px;
      background: var(--surface);
      transition: border-color 0.2s;
    }
    .account-item:hover {
      border-color: var(--primary);
    }
    .acc-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .acc-icon-wrap {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      background: var(--surface-soft);
      color: var(--muted);
    }
    .acc-icon-wrap.savings { color: var(--positive); background: rgba(16, 185, 129, 0.1); }
    .acc-icon-wrap.current { color: var(--primary); background: var(--primary-soft); }
    
    .acc-info strong {
      display: block;
      font-size: 14px;
      color: var(--text);
    }
    .acc-info span {
      font-size: 12px;
      color: var(--muted);
    }
    .acc-balance {
      text-align: right;
    }
    .acc-balance strong {
      display: block;
      font-size: 15px;
      color: var(--text);
    }
    .status-dot {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .status-dot.active { color: var(--positive); }
    .status-dot.frozen { color: var(--warning); }
    .status-dot.closed { color: var(--danger); }

    .transactions-card {
      overflow: hidden;
    }
    .tx-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 0 16px;
    }
    .tx-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 16px;
      border: 1px solid var(--line);
      border-radius: 12px;
      background: var(--surface);
      transition: background-color 0.2s;
    }
    .tx-item:hover {
      background-color: var(--surface-soft);
    }
    .tx-left {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .tx-direction-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: grid;
      place-items: center;
    }
    .tx-direction-icon.deposit {
      background: rgba(16, 185, 129, 0.1);
      color: var(--positive);
    }
    .tx-direction-icon.withdrawal, .tx-direction-icon.transfer {
      background: rgba(239, 68, 68, 0.1);
      color: var(--danger);
    }
    .tx-direction-icon mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .tx-info strong {
      display: block;
      font-size: 14px;
      color: var(--text);
    }
    .tx-meta-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--muted);
      margin-top: 2px;
    }
    .meta-sep {
      color: var(--line);
    }
    .tx-acc-details {
      font-weight: 500;
    }
    .tx-acc-details strong {
      display: inline;
      font-size: 12px;
      color: var(--text);
    }
    .tx-right {
      text-align: right;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .tx-amount {
      font-size: 15px;
      font-weight: 700;
    }
    .credit { color: var(--positive); }
    .debit { color: var(--danger); }

    .status-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 12px;
      text-transform: uppercase;
    }
    .status-badge.success { background: rgba(16, 185, 129, 0.12); color: var(--positive); }
    .status-badge.failed { background: rgba(239, 68, 68, 0.12); color: var(--danger); }
    .status-badge.pending { background: rgba(245, 158, 11, 0.12); color: var(--warning); }
    
    .empty-placeholder {
      padding: 24px;
      text-align: center;
    }

    @media (max-width: 900px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(BankingApiService);
  accounts: Account[] = [];
  transactions: Transaction[] = [];
  totalBalance = 0;
  totalAccounts = 0;
  monthlySpending = 0;
  chartData = { labels: [] as string[], datasets: [{ data: [] as number[], backgroundColor: ['#2563EB', '#10B981', '#F59E0B', '#EF4444'], borderWidth: 4 }] };
  chartOptions: ChartOptions<'doughnut'> = { responsive: true, cutout: '70%', plugins: { legend: { position: 'bottom' } } };

  ngOnInit() {
    this.api.dashboardSummary().subscribe(summary => {
      this.accounts = summary.accounts;
      this.transactions = summary.recentTransactions;
      this.totalBalance = Number(summary.totalBalance);
      this.totalAccounts = summary.totalAccounts;
      this.monthlySpending = Number(summary.monthlySpending);
      this.chartData = { ...this.chartData, labels: this.accounts.map(a => a.accountName), datasets: [{ ...this.chartData.datasets[0], data: this.accounts.map(a => Number(a.balance)) }] };
    });
  }

  formatAccountNumberShort(num?: string) {
    if (!num) return '';
    return '•••• ' + num.substring(num.length - 4);
  }

  amountClass(tx: Transaction) {
    return tx.transactionType === 'DEPOSIT' ? 'credit' : 'debit';
  }
}
