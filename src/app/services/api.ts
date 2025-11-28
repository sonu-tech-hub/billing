import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})
export class Api {
  apiUrl = 'http://localhost:44384/api/';
  constructor(private http: HttpClient) {

  }
   
  login(data: any) {
    return this.http.post(`${this.apiUrl}/auth/login`, data);
  }
  
}

