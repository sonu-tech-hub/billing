import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../app/services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-page.html',
  styleUrls: ['./login-page.css'],
})
export class LoginPage {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  private authService: AuthService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  constructor() {
    this.loginForm = this.fb.group({
      name: ['', Validators.required],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      silverRate: ['', [Validators.required, Validators.min(0)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { name, mobile, silverRate } = this.loginForm.value;
    console.log('Login attempt with:', name, mobile, silverRate);

    // Store silverRate in cookie (7 days)
    document.cookie = `silverRate=${silverRate}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Strict`;

    // Call auth service login
    
    this.authService.login(name, mobile).subscribe({
      next: (response: any) => {
        // Auth service already handles token storage and silverRate cookie
        console.log('Login successful, token received');
        alert('Login Successful!');
        this.router.navigate(['/dashboard']);
      },


      // login process End 
      error: (err: any) => {
        this.isLoading = false;
        this.errorMessage = err?.error?.message || 'Login failed. Please try again.';
        console.error('Login error this:', err);
        alert(this.errorMessage);
      }
    });


    // TEMP BYPASS LOGIN FOR DEV
    // this.bypassLogin();
    
  }
//   private bypassLogin(): void {
//   localStorage.setItem('authToken', 'dev-token'); // TEMP token setup
//   alert('Temporarily logged in (dev)');
//   this.router.navigate(['/dashboard']);
// }
}