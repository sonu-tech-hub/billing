import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { API_URLS } from '../api.config';

// export interface LoginResponse {
//   // token: string;
//   userId: number;
//   silverRate?: number;
// }
export interface LoginResponse {
  message: string;
  userId: number;
  
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  private authTokenSubject = new BehaviorSubject<string | null>(this.getStoredToken());
  public authToken$ = this.authTokenSubject.asObservable();

  constructor() {}

  /**
   * Login with name and mobile
   * Stores token in localStorage and silverRate in cookie
   */
  login(name: string, mobile: string, silverRate?: number): Observable<LoginResponse> {
    const payload = { userName: name, 
      mobileNo: mobile };

    
    
    return this.http.post<LoginResponse>(API_URLS.LOGIN, payload).pipe(
      tap((response) => {
        if (response.userId) {
          // Store token in localStorage
          localStorage.setItem('authToken', response.userId.toString());
          this.authTokenSubject.next(response.userId.toString());
          
          // Store silverRate in cookie (if provided by backend)
  

          
          
        }
      }),
      catchError((err) => {
        console.error('Login failed:', err);
        throw err;
      })
    );
  }

  /**
   * Logout: Remove token and redirect to login
   */
  logout(): void {
    localStorage.removeItem('authToken');
    this.authTokenSubject.next(null);
    this.router.navigate(['/login']);
  }

  /**
   * Get stored token from localStorage
   */
  getStoredToken(): string | null {
    return localStorage.getItem('authToken');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getStoredToken();
  }

  /**
   * Get silverRate from cookie
   */
  getSilverRateFromCookie(): number {
    const value = `; ${document.cookie}`;
    const parts = value.split('; silverRate=');
    if (parts.length === 2) {
      return parseFloat(parts.pop()?.split(';').shift() || '0');
    }
    return 0;
  }
}
