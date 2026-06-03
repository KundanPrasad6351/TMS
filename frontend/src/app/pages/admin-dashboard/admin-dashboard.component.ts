import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { Transaction, UserProfile } from '../../models/api.models';
import { BankingApiService } from '../../services/banking-api.service';

@Component({
  standalone: true,
  imports: [DatePipe, MatTableModule],
  template: `
    <main class="page">
      <div class="page-header"><div><h1>Admin Dashboard</h1><p class="metric">Users, account activity, and transaction oversight</p></div></div>
      <section class="grid admin-grid">
        <div class="panel">
          <h2>Users</h2>
          <div class="table-wrap">
            <table mat-table [dataSource]="users">
              <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th><td mat-cell *matCellDef="let u">{{ u.fullName }}</td></ng-container>
              <ng-container matColumnDef="email"><th mat-header-cell *matHeaderCellDef>Email</th><td mat-cell *matCellDef="let u">{{ u.email }}</td></ng-container>
              <ng-container matColumnDef="locked"><th mat-header-cell *matHeaderCellDef>Locked</th><td mat-cell *matCellDef="let u">{{ u.locked }}</td></ng-container>
              <tr mat-header-row *matHeaderRowDef="userColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: userColumns;"></tr>
            </table>
          </div>
        </div>
        <div class="panel">
          <h2>Recent transactions</h2>
          <div class="table-wrap">
            <table mat-table [dataSource]="transactions">
              <ng-container matColumnDef="reference"><th mat-header-cell *matHeaderCellDef>Reference</th><td mat-cell *matCellDef="let t">{{ t.reference }}</td></ng-container>
              <ng-container matColumnDef="type"><th mat-header-cell *matHeaderCellDef>Type</th><td mat-cell *matCellDef="let t">{{ t.transactionType }}</td></ng-container>
              <ng-container matColumnDef="created"><th mat-header-cell *matHeaderCellDef>Date</th><td mat-cell *matCellDef="let t">{{ t.createdAt | date:'short' }}</td></ng-container>
              <tr mat-header-row *matHeaderRowDef="txColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: txColumns;"></tr>
            </table>
          </div>
        </div>
      </section>
    </main>
  `,
  styles: [`.admin-grid{grid-template-columns:1fr 1fr}@media(max-width:1000px){.admin-grid{grid-template-columns:1fr}}`]
})
export class AdminDashboardComponent implements OnInit {
  private readonly api = inject(BankingApiService);
  users: UserProfile[] = [];
  transactions: Transaction[] = [];
  userColumns = ['name', 'email', 'locked'];
  txColumns = ['reference', 'type', 'created'];

  ngOnInit() {
    this.api.adminUsers().subscribe(users => this.users = users);
    this.api.adminTransactions().subscribe(transactions => this.transactions = transactions);
  }
}
