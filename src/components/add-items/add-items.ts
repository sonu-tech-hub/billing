import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

//  inter face  to  store data  localy
interface BatchItem {
  productName: string;
  weight: number;
  discount: number;
  finalPrice: number;
}
@Component({
  selector: 'app-add-items',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-items.html',
  styleUrl: './add-items.css',
})
export class AddItems implements OnInit {
  itemForm: FormGroup;
  currentSilverRate: number = 0;

  //  localy store data in the  array
  batchItems: BatchItem[] = [];
  constructor(private fb: FormBuilder) {
    this.itemForm = this.fb.group({
      productName: ['', Validators.required],
      weight: [null, [Validators.required, Validators.min(0)]],
      discount: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      finalPrice: [{ value: 0, disabled: true }], // Disabled because it's calculated
    });
  }

  ngOnInit() {
    // 1. Get Rate from Cookie
    this.currentSilverRate = parseFloat(this.getCookie('silverRate') || '0');

    // 2. Listen to changes in Weight or Discount to auto-calculate
    this.itemForm.valueChanges.subscribe((val) => {
      this.calculatePrice(val.weight, val.discount);
    });
  }

  calculatePrice(weightInGrams: number, discountPercent: number) {
    if (weightInGrams && this.currentSilverRate) {
      const ratePerGram = this.currentSilverRate / 1000;
      const basePrice = weightInGrams * ratePerGram;
      const discountAmount = (basePrice * discountPercent) / 100;
      const total = basePrice - discountAmount;
      this.itemForm.get('finalPrice')?.setValue(total, { emitEvent: false });
    } else {
      this.itemForm.get('finalPrice')?.setValue(0, { emitEvent: false });
    }
  }

  // 1. ADD TO TEMPORARY BATCH  ARRAY FOR  LOCALY

  addToBatch() {
    if (this.itemForm.invalid) return;

    const formValues = this.itemForm.getRawValue();
    const currentPrice = this.itemForm.get('finalPrice')?.value;

    const newItem: BatchItem = {
      productName: formValues.productName,
      weight: formValues.weight,
      discount: formValues.discount,
      finalPrice: currentPrice,
    };

    // Add to array
    this.batchItems.push(newItem);

    // Reset Form for next item
    this.itemForm.reset({ discount: 0, finalPrice: 0 });
    // Focus back on product name field (optional, requires ElementRef)
  }

  // 2. REMOVE FROM BATCH (If user made a mistake)
  removeFromBatch(index: number) {
    this.batchItems.splice(index, 1);
  }

  // 3. SUBMIT ALL TO BACKEND
  submitBatch() {
    if (this.batchItems.length === 0) return;

    console.log('>>> SENDING BATCH TO BACKEND:', this.batchItems);

    // Example: this.http.post('api/save-invoice', { items: this.batchItems }).subscribe(...);

    alert(`Successfully sent ${this.batchItems.length} items to the backend!`);

    // Clear the batch after successful send
    this.batchItems = [];
  }

  // Helper: Calculate Grand Total of the Batch
  get grandTotal(): number {
    return this.batchItems.reduce((acc, item) => acc + item.finalPrice, 0);
  }

  // Helper: Get Silver Rate from Cookie
  private getCookie(name: string): string {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || '';
    return '0';
  }
}
