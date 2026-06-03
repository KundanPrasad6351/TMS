import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs';
import { Account, ApiResponse, DashboardSummary, Page, Transaction, UserProfile } from '../models/api.models';

const API = 'http://localhost:8080/api';

@Injectable({ providedIn: 'root' })
export class BankingApiService {
  private readonly http = inject(HttpClient);

  accounts() {
    return this.http.get<ApiResponse<Page<Account>>>(`${API}/accounts`).pipe(map(res => res.data.content));
  }

  dashboardSummary() {
    return this.http.get<ApiResponse<DashboardSummary>>(`${API}/accounts/dashboard`).pipe(map(res => res.data));
  }

  createAccount(payload: {
    accountName: string;
    accountType: 'SAVINGS' | 'CURRENT';
    accountNumber: string;
    confirmAccountNumber: string;
    transactionPin: string;
    confirmTransactionPin: string;
  }) {
    return this.http.post<ApiResponse<Account>>(`${API}/accounts`, payload).pipe(map(res => res.data));
  }

  unlinkAccount(accountNumber: string, transactionPin: string) {
    return this.http.delete<ApiResponse<Account>>(`${API}/accounts/${accountNumber}`, { body: { transactionPin } }).pipe(map(res => res.data));
  }

  deposit(accountNumber: string, amount: number, description: string, transactionPin: string) {
    return this.http.post<ApiResponse<Transaction>>(`${API}/transactions/${accountNumber}/deposit`, { amount, description, transactionPin }).pipe(map(res => res.data));
  }

  withdraw(accountNumber: string, amount: number, description: string, transactionPin: string) {
    return this.http.post<ApiResponse<Transaction>>(`${API}/transactions/${accountNumber}/withdraw`, { amount, description, transactionPin }).pipe(map(res => res.data));
  }

  transfer(sourceAccountNumber: string, destinationAccountNumber: string, amount: number, description: string, transactionPin: string) {
    return this.http.post<ApiResponse<Transaction>>(`${API}/transactions/transfer`, { sourceAccountNumber, destinationAccountNumber, amount, description, transactionPin }).pipe(map(res => res.data));
  }

  history(accountNumber: string) {
    const params = new HttpParams().set('sort', 'createdAt,desc').set('size', 20);
    return this.http.get<ApiResponse<Page<Transaction>>>(`${API}/transactions/${accountNumber}/history`, { params }).pipe(map(res => res.data.content));
  }

  profile() {
    return this.http.get<ApiResponse<UserProfile>>(`${API}/users/me`).pipe(map(res => res.data));
  }

  updateProfile(fullName: string, phone?: string) {
    return this.http.put<ApiResponse<UserProfile>>(`${API}/users/me`, { fullName, phone }).pipe(map(res => res.data));
  }

  changePassword(currentPassword: string, newPassword: string, confirmPassword: string) {
    return this.http.post<ApiResponse<void>>(`${API}/users/me/password`, { currentPassword, newPassword, confirmPassword });
  }

  changeTransactionPin(accountNumber: string, oldPin: string, newPin: string, confirmNewPin: string) {
    return this.http.post<ApiResponse<Account>>(`${API}/accounts/pin/change`, { accountNumber, oldPin, newPin, confirmNewPin }).pipe(map(res => res.data));
  }

  forgotTransactionPin(email: string, phone: string, accountNumber: string, newPin: string, confirmPin: string) {
    return this.http.post<ApiResponse<Account>>(`${API}/accounts/pin/forgot`, { email, phone, accountNumber, newPin, confirmPin }).pipe(map(res => res.data));
  }

  adminUsers() {
    return this.http.get<ApiResponse<Page<UserProfile>>>(`${API}/admin/users`).pipe(map(res => res.data.content));
  }

  adminTransactions() {
    return this.http.get<ApiResponse<Page<Transaction>>>(`${API}/admin/transactions`).pipe(map(res => res.data.content));
  }
}
