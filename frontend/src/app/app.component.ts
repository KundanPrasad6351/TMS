import { Component, HostListener, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AsyncPipe, NgClass, NgIf } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive, AsyncPipe, NgIf, NgClass,
    MatSidenavModule, MatToolbarModule, MatIconModule, MatButtonModule, MatListModule, MatSlideToggleModule
  ],
  template: `
    <ng-container *ngIf="auth.user$ | async as user; else authOnly">
      <mat-sidenav-container class="shell">
        <mat-sidenav
          #drawer
          [mode]="isMobile ? 'over' : 'side'"
          [opened]="!isMobile"
          class="side">
          <div class="brand">
            <div class="brand-mark">A</div>
            <div>
              <strong>Aegis Bank</strong>
              <span>Retail banking</span>
            </div>
          </div>
          <mat-nav-list class="nav-list">
            <a mat-list-item routerLink="/dashboard" routerLinkActive="active" (click)="closeMobile(drawer)"><mat-icon>dashboard</mat-icon><span>Dashboard</span></a>
            <a mat-list-item routerLink="/accounts" routerLinkActive="active" (click)="closeMobile(drawer)"><mat-icon>account_balance</mat-icon><span>Accounts</span></a>
            <a mat-list-item routerLink="/transactions" routerLinkActive="active" (click)="closeMobile(drawer)"><mat-icon>payments</mat-icon><span>Deposit / Withdraw</span></a>
            <a mat-list-item routerLink="/transfer" routerLinkActive="active" (click)="closeMobile(drawer)"><mat-icon>swap_horiz</mat-icon><span>Transfer Money</span></a>
            <a mat-list-item routerLink="/history" routerLinkActive="active" (click)="closeMobile(drawer)"><mat-icon>receipt_long</mat-icon><span>Transaction History</span></a>
            <a mat-list-item routerLink="/profile" routerLinkActive="active" (click)="closeMobile(drawer)"><mat-icon>person</mat-icon><span>Profile</span></a>
            <a *ngIf="user.roles.includes('ADMIN')" mat-list-item routerLink="/admin" routerLinkActive="active" (click)="closeMobile(drawer)"><mat-icon>admin_panel_settings</mat-icon><span>Admin</span></a>
          </mat-nav-list>
        </mat-sidenav>
        <mat-sidenav-content>
          <mat-toolbar class="topbar">
            <button *ngIf="isMobile" mat-icon-button aria-label="Open navigation" (click)="drawer.toggle()"><mat-icon>menu</mat-icon></button>
            <div class="header-user">
              <div class="avatar">{{ initials(user.fullName) }}</div>
              <div>
                <strong>{{ user.fullName }}</strong>
                <span>Last login: Today, 07:39 AM</span>
              </div>
            </div>
            <span class="spacer"></span>
            <button mat-icon-button class="notification" aria-label="Notifications">
              <mat-icon>notifications</mat-icon>
              <span>3</span>
            </button>
            <mat-slide-toggle (change)="toggleTheme($event.checked)">Dark</mat-slide-toggle>
            <button mat-stroked-button class="logout" aria-label="Logout" (click)="auth.logout()"><mat-icon>logout</mat-icon>Logout</button>
          </mat-toolbar>
          <router-outlet />
        </mat-sidenav-content>
      </mat-sidenav-container>
    </ng-container>
    <ng-template #authOnly><router-outlet /></ng-template>
  `,
  styles: [`
    .shell { min-height: 100vh; background: var(--bg); }
    .side { width: 292px; border-right: 1px solid var(--line); background: var(--surface); padding: 18px 14px; }
    .brand { min-height: 72px; display: flex; align-items: center; gap: 12px; padding: 0 10px 18px; }
    .brand-mark { width: 42px; height: 42px; border-radius: 14px; display: grid; place-items: center; background: var(--primary); color: #fff; font-weight: 800; box-shadow: 0 12px 28px rgba(37,99,235,.28); }
    .brand strong { display: block; font-size: 20px; letter-spacing: 0; }
    .brand span, .header-user span { display: block; color: var(--muted); font-size: 12px; margin-top: 3px; }
    .nav-list a { position: relative; height: 48px; border-radius: 14px; margin: 6px 0; color: var(--muted); }
    .nav-list mat-icon { color: inherit; margin-right: 12px; }
    .nav-list a.active { background: var(--primary-soft); color: var(--primary); font-weight: 700; }
    .nav-list a.active::before { content: ""; position: absolute; left: 0; top: 10px; bottom: 10px; width: 4px; border-radius: 999px; background: var(--primary); }
    .topbar { position: sticky; top: 0; z-index: 2; min-height: 72px; border-bottom: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 92%, transparent); backdrop-filter: blur(14px); padding: 0 24px; }
    .header-user { display: flex; align-items: center; gap: 12px; }
    .avatar { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(135deg, #2563eb, #10b981); color: #fff; font-weight: 800; }
    .spacer { flex: 1; }
    .notification { position: relative; margin-right: 8px; }
    .notification span { position: absolute; top: 6px; right: 5px; min-width: 17px; height: 17px; border-radius: 999px; background: var(--danger); color: #fff; font-size: 10px; line-height: 17px; }
    .logout { margin-left: 12px; border-radius: 999px; }
    .logout mat-icon { margin-right: 6px; }
    @media (max-width: 860px) {
      .side { width: min(292px, 88vw); }
      .topbar { padding: 0 12px; gap: 6px; }
      .header-user span { display: none; }
      .logout { min-width: 44px; padding: 0 10px; }
      .logout mat-icon { margin: 0; }
      .logout { font-size: 0; }
    }
  `]
})
export class AppComponent {
  readonly auth = inject(AuthService);
  isMobile = window.innerWidth <= 860;

  @HostListener('window:resize')
  onResize() {
    this.isMobile = window.innerWidth <= 860;
  }

  toggleTheme(enabled: boolean) {
    document.body.classList.toggle('dark-theme', enabled);
  }

  initials(name: string) {
    return name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  }

  closeMobile(drawer: { close: () => void }) {
    if (this.isMobile) {
      drawer.close();
    }
  }
}
