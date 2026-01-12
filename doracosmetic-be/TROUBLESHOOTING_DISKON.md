# TROUBLESHOOTING: Kode Diskon Tidak Valid

## ✅ Backend Sudah Bekerja!

Test API backend berhasil:
```bash
php test_api.php
```

**Response:**
```json
{
  "success": true,
  "message": "Kode diskon berhasil diterapkan",
  "data": {
    "code": "NEWYEAR2026",
    "description": "Diskon Tahun Baru 2026 - 15%",
    "type": "percentage",
    "amount": "15.00",
    "discount_amount": 38700,
    "subtotal": 258000,
    "total": 219300
  }
}
```

---

## ⚠️ Masalah Ada di Frontend!

Jika muncul error "Kode diskon tidak valid" di mobile app, cek:

### 1. **URL API Benar?**
```javascript
// Pastikan URL nya benar
const API_URL = 'http://YOUR_IP_ADDRESS:8000/api/discount-codes/apply';
// JANGAN http://localhost:8000 kalau dari mobile device!
// Gunakan IP komputer, misal: http://192.168.1.100:8000
```

**Cara cek IP komputer:**
```bash
# Windows
ipconfig
# Cari IPv4 Address

# Mac/Linux  
ifconfig
```

### 2. **Request Format Benar?**
```javascript
// Request HARUS seperti ini:
const response = await fetch('http://192.168.1.100:8000/api/discount-codes/apply', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  body: JSON.stringify({
    code: 'NEWYEAR2026',        // String
    subtotal: 258000             // Number (BUKAN string "258000")
  })
});
```

### 3. **Cek Response di Console**
```javascript
const applyDiscount = async () => {
  try {
    console.log('Sending request...', {
      code: discountCode,
      subtotal: cartSubtotal
    });
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        code: discountCode,
        subtotal: cartSubtotal
      })
    });
    
    console.log('Response status:', response.status);
    
    const result = await response.json();
    console.log('Response body:', result);
    
    if (result.success) {
      // Berhasil
      console.log('Discount applied:', result.data);
    } else {
      // Gagal
      console.error('Error:', result.message);
    }
  } catch (error) {
    console.error('Network error:', error);
  }
};
```

### 4. **Test dengan cURL**
```bash
# Test dari terminal untuk pastikan API bisa diakses
curl -X POST http://localhost:8000/api/discount-codes/apply \
  -H "Content-Type: application/json" \
  -d "{\"code\":\"NEWYEAR2026\",\"subtotal\":258000}"
```

### 5. **Cek Laravel Log**
Sekarang backend sudah ada logging. Cek file log:
```bash
# Lihat log real-time
tail -f storage/logs/laravel.log

# Atau buka file:
storage/logs/laravel.log
```

Log akan menunjukkan apa yang diterima backend:
```
[2026-01-11 10:00:00] local.INFO: Discount Code Request 
{
  "code": "NEWYEAR2026",
  "subtotal": 258000,
  "all_data": {
    "code": "NEWYEAR2026",
    "subtotal": 258000
  }
}
```

---

## 🔧 Solusi Umum

### Jika dari Mobile Device (React Native/Flutter):

**React Native:**
```javascript
// Gunakan IP komputer, BUKAN localhost!
const API_BASE = 'http://192.168.1.100:8000/api';

// Pastikan Android emulator bisa akses:
// - Android Emulator: gunakan 10.0.2.2:8000
// - iOS Simulator: gunakan localhost:8000
// - Real Device: gunakan IP komputer (192.168.x.x)
```

**Flutter:**
```dart
// Android Emulator
final apiUrl = 'http://10.0.2.2:8000/api/discount-codes/apply';

// Real Device / iOS
final apiUrl = 'http://192.168.1.100:8000/api/discount-codes/apply';
```

### Jika dari Web Browser:

Pastikan Laravel server berjalan dan bisa diakses:
```bash
# Start server dengan host 0.0.0.0 agar bisa diakses dari luar
php artisan serve --host=0.0.0.0 --port=8000
```

---

## ✅ Test Script

Gunakan file `test_api.php` untuk test backend:
```bash
php test_api.php
```

Jika ini berhasil tapi mobile app gagal, berarti masalah di **koneksi network** atau **URL yang salah**.

---

## 📝 Checklist Debugging

- [ ] Backend API tested dengan `php test_api.php` → SUKSES ✅
- [ ] URL API menggunakan IP komputer (bukan localhost)
- [ ] Headers request sudah benar (Content-Type: application/json)
- [ ] Body request format JSON yang valid
- [ ] Subtotal dikirim sebagai number, bukan string
- [ ] Code dikirim sebagai string
- [ ] Laravel server running (`php artisan serve`)
- [ ] Firewall tidak memblock port 8000
- [ ] Mobile device dan komputer dalam satu network WiFi

---

## 🆘 Jika Masih Error

Kirimkan info berikut:
1. Screenshot error di mobile app
2. Console log dari frontend
3. Laravel log (`storage/logs/laravel.log`)
4. URL yang digunakan
5. Device yang dipakai (emulator/real device)
