import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>
            <span class="logo">SHOWTIME</span>
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form (ngSubmit)="onLogin()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Studio Slug</mat-label>
              <input matInput [(ngModel)]="studioSlug" name="studioSlug" required>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput type="email" [(ngModel)]="email" name="email" required>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput type="password" [(ngModel)]="password" name="password" required>
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit"
                    class="full-width login-btn" [disabled]="loading()">
              @if (loading()) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                Sign In
              }
            </button>
          </form>

          <div class="signup-link">
            <span>New to Showtime?</span>
            <a routerLink="/signup">Sign up now</a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 50%, #1a1a1a 100%);
    }

    .login-card {
      width: 100%;
      max-width: 400px;
      padding: 40px;
      background: rgba(0, 0, 0, 0.85);
      border-radius: 8px;
    }

    .logo {
      font-size: 2.5rem;
      font-weight: bold;
      color: #e50914;
      letter-spacing: 2px;
    }

    mat-card-header {
      justify-content: center;
      margin-bottom: 30px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .login-btn {
      height: 48px;
      font-size: 16px;
      margin-top: 16px;
      background-color: #e50914 !important;
    }

    .signup-link {
      margin-top: 24px;
      text-align: center;
      color: #737373;
    }

    .signup-link a {
      color: #fff;
      margin-left: 8px;
      text-decoration: none;
    }

    .signup-link a:hover {
      text-decoration: underline;
    }

    mat-spinner {
      display: inline-block;
    }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  studioSlug = '';
  email = '';
  password = '';
  loading = signal(false);

  onLogin(): void {
    if (!this.studioSlug || !this.email || !this.password) {
      return;
    }

    this.loading.set(true);

    this.authService.getStudioBySlug(this.studioSlug).subscribe({
      next: (studio) => {
        this.authService.setStudio(studio);
        this.authService.login({
          studioId: studio.id,
          email: this.email,
          password: this.password
        }).subscribe({
          next: () => {
            this.loading.set(false);
            this.router.navigate(['/home']);
          },
          error: (err) => {
            this.loading.set(false);
            this.snackBar.open(err.error?.message || 'Login failed', 'Close', {
              duration: 3000
            });
          }
        });
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Studio not found', 'Close', { duration: 3000 });
      }
    });
  }
}
