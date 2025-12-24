# Billing Application - Architecture & Auth Flow Guide

## Overview
Complete authentication flow with token-based security, route guards, and optimized bill generation.

---

## Architecture

### 1. **Auth Service** (`src/app/services/auth.service.ts`)
- **Purpose:** Centralized authentication logic
- **Key Methods:**
  - `login(name, mobile)` → Calls `/auth/login`, stores token in localStorage, stores silverRate in cookie
  - `logout()` → Removes token, navigates to login
  - `isAuthenticated()` → Checks if valid token exists
  - `getSilverRateFromCookie()` → Retrieves silverRate from browser cookies

### 2. **Auth Guard** (`src/app/guards/auth.guard.ts`)
- **Purpose:** Protect routes that require authentication
- **Applied To:**
  - `/dashboard` and all children
  - `/dashboard/add-items`
  - `/generate-bill`
- **Behavior:** If no token → redirect to `/login`

### 3. **Auth Interceptor** (`src/app/auth.interceptor.ts`)
- **Purpose:** Automatically adds Bearer token to all HTTP requests
- **Flow:** 
  - Checks if token exists in localStorage
  - If yes → Clones request and adds `Authorization: Bearer <token>` header
  - If no → Request passes through as-is

---

## Authentication Flow (Step-by-Step)

### Step 1: Login Page
```
User enters: name, mobile, silverRate
↓
POST /auth/login { name, mobile }
↓
Backend returns: { token: "jwt_token", silverRate: 50 }
↓
AuthService:
  - Stores token in localStorage
  - Stores silverRate in cookie (24 hours)
  - Notifies components via BehaviorSubject
↓
Navigate to /dashboard
```

### Step 2: Add Items (Protected Route)
```
Guard checks: Is user authenticated?
- YES → Load AddItems component
- NO → Redirect to /login

AddItems ngOnInit:
  - Get silverRate from cookie (via AuthService)
  - If not found → Alert and redirect to login
  - Fetch from cookie: `silverRate = authService.getSilverRateFromCookie()`

User fills items and submits:
  - POST /addOrder with items
  - Interceptor adds: Authorization: Bearer <token>
  - On success: Save payload to localStorage, save orderId
  - Navigate to /generate-bill
```

### Step 3: Generate Bill (Protected Route + Backend Fetch)
```
Guard checks: Is user authenticated?
- YES → Load GenerateBill component
- NO → Redirect to /login

GenerateBill ngOnInit:
  - Check if orderId in localStorage
  - YES → Fetch from backend: GET /bills/{orderId}
    - If success → Use backend data
    - If fail → Use localStorage fallback
  - NO → Use localStorage directly
  
Display bill with:
  - Items, grand total, silver rate
  - Multiple paper size options
  - Print button (window.print())
```

---

## API Endpoints

| Method | Endpoint | Auth | Request | Response |
|--------|----------|------|---------|----------|
| POST | `/auth/login` | ❌ | `{ name, mobile }` | `{ token, silverRate }` |
| POST | `/addOrder` | ✅ | `{ items[], grandTotal }` | `{ success: true, orderId }` |
| GET | `/bills/{orderId}` | ✅ | — | `{ items[], grandTotal }` |

---

## Token & Cookie Management

### localStorage
- **Key:** `authToken`
- **Value:** JWT token from backend
- **Cleared on:** Logout or manual removal
- **Used by:** Interceptor, Auth Guard

### Browser Cookies
- **Key:** `silverRate`
- **Value:** Silver price (e.g., "50")
- **Expiry:** 24 hours
- **Scope:** Path=/

### localStorage (Bill Data - Fallback)
- **Key:** `currentBillData`
- **Value:** Order payload `{ items[], grandTotal }`
- **Used:** If `/bills/{orderId}` API fails

---

## Error Handling

### 401 Unauthorized
- Triggered by: Token expired or invalid
- Handler: Show alert → Call `authService.logout()` → Redirect to login

### Network Errors
- GenerateBill: Fallback to localStorage
- AddItems: Show error alert, stay on page

### Missing Data
- No silverRate cookie on AddItems → Alert + redirect to login
- No orderId or localStorage data on GenerateBill → Alert + redirect to dashboard

---

## Component Updates Summary

### `login-page.ts` ✅
- Uses `AuthService.login()` instead of manual HTTP
- Cleaner error handling
- Token & silverRate stored automatically

### `add-items.ts` ✅
- Enabled POST to `/addOrder` (uncommented & optimized)
- Uses `AuthService.getSilverRateFromCookie()`
- Saves orderId for backend bill fetch
- 401 errors trigger logout

### `generate-bill.ts` ✅
- Tries to fetch from backend first: `GET /bills/{orderId}`
- Falls back to localStorage if API fails
- Proper loading states and error messages

### Routes (`app.routes.ts`) ✅
- Auth guards on protected routes
- Wildcard route redirects to login

---

## Testing Checklist

1. **Login Flow**
   - ✅ Fill login form → Submit
   - ✅ Check localStorage for `authToken`
   - ✅ Check cookies for `silverRate`
   - ✅ Navigate to `/dashboard`

2. **Add Items Flow**
   - ✅ Silver rate displays correctly
   - ✅ Add items to batch
   - ✅ Submit → POST to `/addOrder` with token
   - ✅ Check Network tab: `Authorization: Bearer <token>` header present
   - ✅ Check localStorage: `currentBillData` & `orderId` saved
   - ✅ Navigate to `/generate-bill`

3. **Generate Bill Flow**
   - ✅ If orderId exists → Fetch from backend
   - ✅ If API fails → Use localStorage data
   - ✅ Display bill correctly
   - ✅ Print works (Ctrl+P)

4. **Auth Guard**
   - ✅ Direct access to `/dashboard` without token → Redirect to login
   - ✅ Direct access to `/generate-bill` without token → Redirect to login

5. **Session Expiry**
   - ✅ Manually remove token from localStorage
   - ✅ Submit order → 401 error → Alert + logout
   - ✅ Redirect to login

---

## Environment Setup

### Backend Requirements
- `/auth/login` endpoint returns `{ token, silverRate }`
- `/addOrder` endpoint saves order, returns `{ success, orderId }`
- `/bills/{orderId}` endpoint returns bill details
- All POST/GET endpoints require `Authorization: Bearer <token>` header

### Local Backend URL
```
http://localhost:44384/api
```

---

## Code Quality

✅ **TypeScript Interfaces** for all API responses
✅ **Error Handling** at every step
✅ **Loading States** (isLoading, isSubmitting)
✅ **Comments** explaining complex logic
✅ **Route Guards** protecting sensitive routes
✅ **Centralized** auth logic (single source of truth)
✅ **Fallback** mechanisms (backend → localStorage)
✅ **No Console Logs** in production (only in dev)

---

## File Structure

```
src/
├── app/
│   ├── services/
│   │   └── auth.service.ts          ✅ NEW: Auth logic
│   ├── guards/
│   │   └── auth.guard.ts            ✅ NEW: Route protection
│   ├── auth.interceptor.ts          ✅ UPDATED: Uses AuthService
│   ├── api.config.ts                ✅ UPDATED: Added GET_BILL
│   ├── app.routes.ts                ✅ UPDATED: Added guards
│   └── app.config.ts
├── pages/
│   ├── login-page/
│   │   └── login-page.ts            ✅ UPDATED: Uses AuthService
│   └── dash-board/
│       └── dash-board.ts
├── components/
│   ├── add-items/
│   │   └── add-items.ts             ✅ UPDATED: Enabled POST
│   └── generate-bill/
│       └── generate-bill.ts         ✅ UPDATED: Backend fetch + fallback
└── main.ts
```

---

## Next Steps (If Needed)

1. Add refresh token logic (optional)
2. Add user profile page (optional)
3. Add order history (optional)
4. Add role-based access control (optional)

---

**All errors cleared. Authentication system complete & optimized! 🚀**
