import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import {
  LoginRequest,
  SignupRequest,
  AuthResponse,
  SignupResponse,
  CurrentUser,
  Studio
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:8080/api';

  private currentUserSignal = signal<CurrentUser | null>(null);
  private tokenSignal = signal<string | null>(null);
  private studioSignal = signal<Studio | null>(null);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly token = this.tokenSignal.asReadonly();
  readonly studio = this.studioSignal.asReadonly();

  readonly isAuthenticated = computed(() => !!this.tokenSignal());
  readonly isAdmin = computed(() => {
    const user = this.currentUserSignal();
    return user?.roles?.includes('ADMIN') || user?.permissions?.includes('STUDIO_ADMIN') || false;
  });

  constructor(private http: HttpClient, private router: Router) {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const token = localStorage.getItem('accessToken');
    const user = localStorage.getItem('currentUser');
    const studio = localStorage.getItem('studio');

    if (token) {
      this.tokenSignal.set(token);
    }
    if (user) {
      this.currentUserSignal.set(JSON.parse(user));
    }
    if (studio) {
      this.studioSignal.set(JSON.parse(studio));
    }
  }

  getStudioBySlug(slug: string): Observable<Studio> {
    return this.http.get<Studio>(`${this.API_URL}/studios/slug/${slug}`);
  }

  signup(request: SignupRequest): Observable<SignupResponse> {
    return this.http.post<SignupResponse>(`${this.API_URL}/auth/signup`, request);
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, request).pipe(
      tap(response => {
        this.tokenSignal.set(response.accessToken);
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);

        const user: CurrentUser = {
          userId: response.userId,
          studioId: response.studioId,
          email: response.email,
          roles: response.roles,
          permissions: response.permissions
        };
        this.currentUserSignal.set(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
      })
    );
  }

  setStudio(studio: Studio): void {
    this.studioSignal.set(studio);
    localStorage.setItem('studio', JSON.stringify(studio));
  }

  logout(): void {
    const token = this.tokenSignal();
    if (token) {
      this.http.post(`${this.API_URL}/auth/logout`, {}).subscribe({
        error: () => console.log('Logout API error (session may already be invalid)')
      });
    }

    this.tokenSignal.set(null);
    this.currentUserSignal.set(null);
    this.studioSignal.set(null);

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('studio');

    this.router.navigate(['/login']);
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/refresh`, { refreshToken }).pipe(
      tap(response => {
        this.tokenSignal.set(response.accessToken);
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
      }),
      catchError(error => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  hasPermission(permission: string): boolean {
    const user = this.currentUserSignal();
    return user?.permissions?.includes(permission) || user?.permissions?.includes('STUDIO_ADMIN') || false;
  }

  hasRole(role: string): boolean {
    const user = this.currentUserSignal();
    return user?.roles?.includes(role) || false;
  }
}
