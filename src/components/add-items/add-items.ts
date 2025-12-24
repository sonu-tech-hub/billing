import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http'; 
import { API_URLS } from '../../app/api.config';
import { AuthService } from '../../app/services/auth.service';

interface BatchItem {
  productName: string;
  weight: number;      // grams
  rate: number;        // selling %
  ratePerKg: number;   // ₹
  finalPrice: number;  // ₹
}

@Component({
  selector: 'app-add-items',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-items.html',
  styleUrls: ['./add-items.css'],
})
export class AddItems implements OnInit {

  itemForm: FormGroup;
  currentSilverRate = 0;
  batchItems: BatchItem[] = [];
  isSubmitting = false;

  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  constructor() {
    this.itemForm = this.fb.group({
      productName: ['', Validators.required],
      weight: [null, [Validators.required, Validators.min(1)]], // grams
      rate: [0, [Validators.required, Validators.min(1), Validators.max(100)]], // %
      finalPrice: [{ value: 0, disabled: true }]
    });
  }

  ngOnInit(): void {
    this.currentSilverRate = this.authService.getSilverRateFromCookie();

    if (!this.currentSilverRate) {
      alert('Silver rate not found. Please login again.');
      this.router.navigate(['/login']);
      return;
    }

    this.itemForm.valueChanges.subscribe(val => {
      this.calculatePrice(val.weight, val.rate);
    });
  }

  // ✅  CALCULATION LOGIC
  calculatePrice(weightInGrams: number, sellPercent: number): void {
    if (!weightInGrams || !sellPercent || !this.currentSilverRate) {
      this.itemForm.get('finalPrice')?.setValue(0, { emitEvent: false });
      return;
    }

    const ratePerKg = (this.currentSilverRate * sellPercent) / 100;
    const price = (ratePerKg * weightInGrams) / 1000;

    this.itemForm.get('finalPrice')?.setValue(price, { emitEvent: false });
  }

  addToBatch(): void {
    if (this.itemForm.invalid) return;

    const vals = this.itemForm.getRawValue();

    const ratePerKg = (this.currentSilverRate * vals.rate) / 100;
    const price = (ratePerKg * vals.weight) / 1000;

    this.batchItems.push({
      productName: vals.productName,
      weight: vals.weight,
      rate: vals.rate,
      ratePerKg: ratePerKg,
      finalPrice: price
    });

    this.itemForm.reset({ rate: 0, finalPrice: 0 });
  }
  
  

  removeFromBatch(index: number): void {
    this.batchItems.splice(index, 1);
  }

  get grandTotal(): number {
    return this.batchItems.reduce((sum, item) => sum + item.finalPrice, 0);
  }

  submitBatch(): void {
    if (this.batchItems.length === 0) {
      alert('Please add items first');
      return;
    }
    this.isSubmitting = true;
    const payload = {
    items: this.batchItems,
    grandTotal: this.grandTotal
  };

  // ✅ API CALL
  // this.http.post(API_URLS.ADD_ITEMS, payload).subscribe({
  //   next: (res: any) => {

      

      

  //     this.isSubmitting = false;
  //     this.router.navigate(['/generate-bill']);
  //   },

  //   error: (err) => {
  //     console.error('Submit failed', err);
  //     this.isSubmitting = false;

  //     alert('Failed to submit items. Please try again.');
  //   }
  // });


    // TEMP DEV SAVE
    localStorage.setItem(
      'currentBillData',
      JSON.stringify({
        items: this.batchItems,
        grandTotal: this.grandTotal
      })
    );

    this.router.navigate(['/generate-bill']);
  }
}
