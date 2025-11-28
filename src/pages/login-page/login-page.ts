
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
      const { name, mobile, silverRate } = this.loginForm.value;

      // 1. Store Silver Rate in Cookies (Native JS method)
      // Expires in 1 day (86400 seconds)
      document.cookie = `silverRate=${silverRate}; path=/; max-age=86400; SameSite=Strict`;
      console.log('Cookie Saved: Silver Rate = ' + silverRate);

      // 2. Prepare payload for Backend (sending for the  backend)
      const payload = {
        name: name,
        mobile: mobile
      };

      // 3. data ready to send
      console.log('Sending to Backend:', payload);
      this.router.navigate(['dashboard']);
      // Actual code would look like:
      // this.http.post('YOUR_API_URL/login', payload).subscribe({
      // next: (response) => {
        // Assuming backend response is: { token: "eyJhbGci..." }
        // if (response.token) {
          // this.processToken(response.token);
        // }
      // },
      // error: (err) => {
        // console.error('Login Failed', err);
        // alert('Invalid phone number ');
      // }
    // });
      // 
      // });
      
      alert('Login Successful! Silver Rate saved to cookies.');
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}