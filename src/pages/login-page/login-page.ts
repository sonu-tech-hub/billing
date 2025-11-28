import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {
  loginForm: FormGroup;
  
  private http = inject(HttpClient); 

  constructor(private fb: FormBuilder, private router: Router) {
    this.loginForm = this.fb.group({
      name: ['', Validators.required],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      silverRate: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      // 1. Extract values
      const { name, mobile, silverRate } = this.loginForm.value;

      // 2. Create Payload: SEND NAME AND MOBILE (Exclude Silver Rate)
      const payload = {
        name: name,
        mobile: mobile
      };

      console.log('Sending Name & Mobile to Backend:', payload);

      // 3. Call Backend
      this.http.post<any>('https://your-api.com/login', payload).subscribe({
        next: (response) => {
          if (response.token) {
            this.processToken(response.token, silverRate);
          } else {
            console.warn('No token received, using manual inputs');
            this.setCookieAndRedirect(silverRate);
          }
        },
        error: (err) => {
          console.error('Login Failed', err);
          alert('Login Failed. Please check your details.');
        }
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }

  processToken(token: string, manualRate: any) {
    // A. Save Token
    localStorage.setItem('authToken', token);

    // B. Decode Token
    const decoded = this.decodeToken(token);
    
    // C. Determine Silver Rate (Token priority, fallback to manual input)
    const finalRate = decoded.silverRate || manualRate;

    // D. Save & Redirect
    this.setCookieAndRedirect(finalRate);
  }

  setCookieAndRedirect(rate: any) {
    document.cookie = `silverRate=${rate}; path=/; max-age=86400; SameSite=Strict`;
    alert('Login Successful!');
    this.router.navigate(['dashboard']);
  }

  private decodeToken(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        window.atob(base64).split('').map((c) => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      return {};
    }
  }
}