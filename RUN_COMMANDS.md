# Playwright Run Commands

## تشغيل كل التستات
```
npx playwright test
```

## تشغيل بالمتصفح ظاهر (headed)
```
npx playwright test --headed
```

## تشغيل بالـ UI Mode
```
npx playwright test --ui
```

## تشغيل بالـ Debug
```
npx playwright test --debug
```

## فتح التقرير
```
npx playwright show-report
```

---

## Login
```
npx playwright test tests/login.spec.ts
npx playwright test tests/login.spec.ts --headed
```

## Categories
```
npx playwright test tests/categories/categories.spec.ts
npx playwright test tests/categories/categories.spec.ts --headed
```

## Main Categories
```
npx playwright test tests/categories/maincategories.spec.ts
npx playwright test tests/categories/maincategories.spec.ts --headed
```

## Sub Categories
```
npx playwright test tests/categories/subcategories.spec.ts
npx playwright test tests/categories/subcategories.spec.ts --headed
```

## Voucher Product
```
npx playwright test tests/products/voucherproduct.spec.ts
npx playwright test tests/products/voucherproduct.spec.ts --headed
```

## Range Product
```
npx playwright test tests/products/rangeproduct.spec.ts
npx playwright test tests/products/rangeproduct.spec.ts --headed
```

## Topup Product
```
npx playwright test tests/products/topupproduct.spec.ts
npx playwright test tests/products/topupproduct.spec.ts --headed
```

## Product Filters (كل فلتر في ملف لوحده)
الـ OTP بيتطلب مرة واحدة بس في `auth.setup.ts`، والجلسة بتتحفظ في `.auth/user.json` وكل التستات بتستخدمها.
لو الجلسة انتهت، أول run هيطلب OTP تاني تلقائيًا. ولو عايز تجبره يعمل login من جديد امسح `.auth/user.json`.

> لازم يكون عندك ملف `.env` فيه بيانات الدخول (انسخ `.env.example`).
```
# كل الفلاتر
npx playwright test tests/products/filters --headed --workers=1

# Search
npx playwright test tests/products/filters/search.spec.ts --headed

# Price
npx playwright test tests/products/filters/price.spec.ts --headed

# Product Type
npx playwright test tests/products/filters/producttype.spec.ts --headed

# Status
npx playwright test tests/products/filters/status.spec.ts --headed

# Stock
npx playwright test tests/products/filters/stock.spec.ts --headed

# Category
npx playwright test tests/products/filters/category.spec.ts --headed

# Country
npx playwright test tests/products/filters/country.spec.ts --headed

# Combined (type + status + price)
npx playwright test tests/products/filters/combined.spec.ts --headed
```

---

## باقي الـ Admin Panel (بنفس ترتيب القايمة الجانبية)
```
# Price List
npx playwright test tests/pricelist

# Users (Customers / Staff / Sales Staff / Roles / Sign Up Requests)
npx playwright test tests/users
npx playwright test tests/users/customers.spec.ts

# Wallets (Customers / Sales Staff / Sales Withdrawals)
npx playwright test tests/wallets

# Payment Methods (All / Top-up Review / Add New Method)
npx playwright test tests/paymentmethods

# Orders (All Orders / Orders Request)
npx playwright test tests/orders

# Tickets (Support Tickets / Contacts Request)
npx playwright test tests/tickets

# License Manager
npx playwright test tests/licensemanager

# Suppliers (All / Sup Products Reports / Orders Activities)
npx playwright test tests/suppliers

# Reports (Order / User / Finance)
npx playwright test tests/reports

# Activity Recording
npx playwright test tests/activityrecording

# Accountant
npx playwright test tests/accountant

# Affiliate (Program / Settings)
npx playwright test tests/affiliate

# Settings (General / Landing Page / Exchange Rate / Auto Delivery) — بيقرا بس ومش بيحفظ
npx playwright test tests/settings

# Profile
npx playwright test tests/profile
```

## لوحة الكستمر (app-dev) — `tests/customer`
مفيهاش OTP: `customer.setup.ts` بيعمل login لوحده كل run ويحفظ الجلسة في `.auth/customer.json`.
محتاج في `.env`: `CUSTOMER_EMAIL` و `CUSTOMER_PASSWORD` (و `CUSTOMER_BASE_URL` اختياري).
تستات الـ login/logout بتشتغل في الآخر (teardown) عشان بتقفل الجلسة.
```
# كل تستات الكستمر
npx playwright test --project=customer

# كل صفحة لوحدها (بنفس ترتيب القايمة الجانبية)
npx playwright test tests/customer/dashboard
npx playwright test tests/customer/shopping
npx playwright test tests/customer/productcatalog
npx playwright test tests/customer/wallets
npx playwright test tests/customer/affiliate
npx playwright test tests/customer/orders
npx playwright test tests/customer/tickets
npx playwright test tests/customer/settings
npx playwright test tests/customer/cart

# Login / Logout بس
npx playwright test tests/customer/login.spec.ts

# من غير متصفح ظاهر ومن غير بطء (PowerShell)
$env:HEADLESS='1'; $env:SLOWMO='0'; npx playwright test --project=customer
```

## تشغيل من غير متصفح ظاهر ومن غير بطء
بيشتغل لما الجلسة المحفوظة في `.auth/user.json` تكون لسه شغالة (لو انتهت شغّل عادي واكتب الـ OTP).
```
# Git Bash
HEADLESS=1 SLOWMO=0 npx playwright test tests/users

# PowerShell
$env:HEADLESS='1'; $env:SLOWMO='0'; npx playwright test tests/users
```

---

## تشغيل فولدر كامل
```
npx playwright test tests/categories
npx playwright test tests/products
```

## تشغيل تست واحد بالاسم
```
npx playwright test -g "اسم التست"
```

## تشغيل تست في سطر معين
```
npx playwright test tests/products/rangeproduct.spec.ts:25
```

## تشغيل بدون slowMo / بعدد workers معين
```
npx playwright test --workers=1
```
