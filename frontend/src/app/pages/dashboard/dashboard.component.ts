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
        <div><h1>Dashboard</h1><p class="metric">Account summary, balance overview, recent transactions, quick actions, and banking statistics</p></div>
      </div>

      <section class="summary-grid">
        <mat-card><mat-card-content><mat-icon>account_balance_wallet</mat-icon><span>Current Balance</span><strong>{{ totalBalance | currency:'INR' }}</strong></mat-card-content></mat-card>
        <mat-card><mat-card-content><mat-icon>account_balance</mat-icon><span>Total Accounts</span><strong>{{ totalAccounts }}</strong></mat-card-content></mat-card>
        <mat-card><mat-card-content><mat-icon>payments</mat-icon><span>Monthly Spending</span><strong>{{ monthlySpending | currency:'INR' }}</strong></mat-card-content></mat-card>
        <mat-card><mat-card-content><mat-icon>receipt_long</mat-icon><span>Recent Transactions</span><strong>{{ transactions.length }}</strong></mat-card-content></mat-card>
      </section>

      <section class="quick-actions">
        <a mat-flat-button color="primary" routerLink="/transfer"><mat-icon>swap_horiz</mat-icon>Transfer Money</a>
        <a mat-stroked-button routerLink="/transactions"><mat-icon>add_card</mat-icon>Deposit Funds</a>
        <a mat-stroked-button routerLink="/transactions"><mat-icon>payments</mat-icon>Withdraw Funds</a>
      </section>

      <section class="dashboard-grid">
        <mat-card>
          <mat-card-header><mat-card-title>Current Balance Overview</mat-card-title></mat-card-header>
          <mat-card-content>
            <div class="chart-wrap" *ngIf="accounts.length; else emptyAccounts">
              <canvas baseChart [data]="chartData" [options]="chartOptions" [type]="'doughnut'"></canvas>
              <div class="chart-center"><span>Total</span><strong>{{ totalBalance | currency:'INR':'symbol':'1.0-0' }}</strong></div>
            </div>
            <ng-template #emptyAccounts><p class="metric">No accounts available.</p></ng-template>
          </mat-card-content>
        </mat-card>

        <mat-card>
          <mat-card-header><mat-card-title>Account Summary</mat-card-title></mat-card-header>
          <mat-card-content>
            <div class="account-row" *ngFor="let account of accounts">
              <div><strong>{{ account.accountName }}</strong><span>{{ account.accountType }} - {{ account.accountNumber }}</span></div>
              <div><strong>{{ account.balance | currency:'INR' }}</strong><span [ngClass]="account.status.toLowerCase()">{{ account.status }}</span></div>
            </div>
          </mat-card-content>
        </mat-card>
      </section>

      <mat-card class="transactions-card">
        <mat-card-header><mat-card-title>Recent Transactions</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="tx-row header"><span>Date</span><span>Description</span><span>Type</span><span>Amount</span><span>Status</span></div>
          <div class="tx-row" *ngFor="let tx of transactions">
            <span>{{ tx.createdAt | date:'dd MMM yyyy' }}</span>
            <strong>{{ tx.description || tx.reference }}</strong>
            <span>{{ tx.transactionType }}</span>
            <span [ngClass]="amountClass(tx)">{{ tx.amount | currency:'INR' }}</span>
            <span class="badge" [ngClass]="tx.status.toLowerCase()">{{ tx.status }}</span>
          </div>
          <p class="metric" *ngIf="!transactions.length">No recent transactions.</p>
        </mat-card-content>
      </mat-card>
    </main>
  `,
  styles: [`
    .summary-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-bottom:16px}
    .summary-grid mat-card-content{display:grid;gap:8px}.summary-grid mat-icon{color:var(--primary)}.summary-grid span{color:var(--muted)}.summary-grid strong{font-size:26px}
    .quick-actions{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:16px}.quick-actions mat-icon{margin-right:6px}
    .dashboard-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}
    .chart-wrap{position:relative;width:min(320px,100%);margin:0 auto}.chart-center{position:absolute;inset:50% auto auto 50%;transform:translate(-50%,-50%);text-align:center}.chart-center span{display:block;color:var(--muted);font-size:12px}.chart-center strong{font-size:20px}
    .account-row{display:flex;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px solid var(--line)}.account-row span{display:block;color:var(--muted);font-size:13px;margin-top:4px}.active{color:var(--positive)}.closed{color:var(--danger)}.frozen{color:var(--warning)}
    .transactions-card{overflow:auto}.tx-row{display:grid;grid-template-columns:140px minmax(180px,1fr) 140px 140px 100px;gap:12px;align-items:center;min-width:760px;padding:12px;border-bottom:1px solid var(--line)}.tx-row.header{color:var(--muted);font-size:12px;text-transform:uppercase;font-weight:700}.credit{color:var(--positive)}.debit{color:var(--danger)}.badge{border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700;background:var(--surface-soft);text-align:center}
    @media(max-width:900px){.dashboard-grid{grid-template-columns:1fr}}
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

  amountClass(tx: Transaction) {
    return tx.transactionType === 'DEPOSIT' ? 'credit' : 'debit';
  }
}
