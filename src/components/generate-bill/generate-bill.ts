import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { API_URLS } from '../../app/api.config';
import { AuthService } from '../../app/services/auth.service';

interface BillItem {
  productName: string;
  weight: number;      // grams
  rate: number;        // selling %
  ratePerKg: number;   // ₹ per kg
  finalPrice: number;  // ₹
}

interface BillData {
  items: BillItem[];
  grandTotal: number;
  customerName?: string;
  orderId?: string;
}

@Component({
  selector: 'app-bill',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './generate-bill.html',
  styleUrls: ['./generate-bill.css']
})
export class GenerateBill implements OnInit {

  billData: BillData | null = null;
  currentDate: Date = new Date();

  shopName = 'Kamal Jewellers';
  silverRate = 0;

  selectedSize: string = 'A5';
  paperSizes = [
    { label: 'A5 Sheet', value: 'A5' }
  ];

  isLoading = true;
  errorMessage = '';

  private router = inject(Router);
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  ngOnInit(): void {
    this.loadBillData();
  }

  // =========================
  // LOAD BILL DATA
  // =========================
  private loadBillData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const orderId = localStorage.getItem('orderId');

    if (orderId) {
      this.fetchBillFromBackend(orderId);
    } else {
      this.loadFromLocalStorage();
    }
  }

  private fetchBillFromBackend(orderId: string): void {
    this.http.get<BillData>(API_URLS.GET_BILL(orderId)).subscribe({
      next: (data) => {
        this.billData = data;
        this.silverRate = this.authService.getSilverRateFromCookie();
        this.isLoading = false;
      },
      error: () => {
        this.loadFromLocalStorage();
      }
    });
  }

  private loadFromLocalStorage(): void {
    const raw = localStorage.getItem('currentBillData');

    if (!raw) {
      this.isLoading = false;
      this.errorMessage = 'No bill data found';
      setTimeout(() => this.router.navigate(['/dashboard/add-items']), 1500);
      return;
    }

    try {
      const parsed = JSON.parse(raw);

      // If stored as array (dev mode)
      if (Array.isArray(parsed)) {
        const items = parsed as BillItem[];
        const grandTotal = items.reduce(
          (sum, item) => sum + (item.finalPrice || 0),
          0
        );
        this.billData = { items, grandTotal };
      }
      // Normal expected shape
      else if (parsed.items && parsed.grandTotal !== undefined) {
        this.billData = parsed as BillData;
      }
      // Fallback
      else {
        const items = [parsed as BillItem];
        const grandTotal = items.reduce(
          (sum, item) => sum + (item.finalPrice || 0),
          0
        );
        this.billData = { items, grandTotal };
      }

      this.silverRate = this.authService.getSilverRateFromCookie();
      this.isLoading = false;

    } catch (err) {
      console.error('Failed to parse bill data', err);
      this.billData = null;
      this.isLoading = false;
    }
  }

  // =========================
  // PRINT & NAVIGATION
  // =========================
  printBill(): void {
    const pageSizes: Record<string, string> = {
      A5: '210mm 148mm'
    };

    const size = pageSizes[this.selectedSize] || '210mm 148mm';

    const style = document.createElement('style');
    style.innerHTML = `@page { size: ${size}; margin: 6mm; }`;
    document.head.appendChild(style);

    setTimeout(() => {
      window.print();
      style.remove();
    }, 100);
  }

  goBack(): void {
    this.router.navigate(['/dashboard/add-items']);
  }
}
