import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, map, tap } from 'rxjs';
import { ApiResponse, AuthResponse } from '../models/api.models';

const API = 'http://localhost:8080/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly userSubject = new BehaviorSubject<AuthResponse | null>(this.loadUser());
  readonly user$ = this.userSubject.asObservable();

  login(username: string, password: string) {
    return this.http.post<ApiResponse<AuthResponse>>(`${API}/auth/login`, { username, password }).pipe(
      map(res => res.data),
      tap(auth => this.persist(auth))
    );
  }

  register(payload: {
    username: string;
    fullName: string;
    dateOfBirth: string;
    gender: 'MALE' | 'FEMALE' | 'OTHER';
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }) {
    return this.http.post<ApiResponse<AuthResponse>>(`${API}/auth/register`, payload).pipe(
      map(res => res.data),
      tap(auth => this.persist(auth))
    );
  }

  verifyForgotPassword(email: string, phone: string) {
    return this.http.post<ApiResponse<void>>(`${API}/auth/forgot-password/verify`, { email, phone });
  }

  resetPassword(email: string, phone: string, newPassword: string, confirmPassword: string) {
    return this.http.post<ApiResponse<void>>(`${API}/auth/forgot-password/reset`, { email, phone, newPassword, confirmPassword });
  }

  logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      this.http.post(`${API}/auth/logout`, { refreshToken }).subscribe();
    }
    localStorage.clear();
    this.userSubject.next(null);
    this.router.navigateByUrl('/login');
  }

  token() {
    return localStorage.getItem('accessToken');
  }

  isAuthenticated() {
    return !!this.token();
  }

  hasRole(role: string) {
    return this.userSubject.value?.roles.includes(role) ?? false;
  }

  private persist(auth: AuthResponse) {
    localStorage.setItem('accessToken', auth.accessToken);
    localStorage.setItem('refreshToken', auth.refreshToken);
    localStorage.setItem('user', JSON.stringify(auth));
    this.userSubject.next(auth);
  }

  private loadUser(): AuthResponse | null {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) as AuthResponse : null;
  }
}
