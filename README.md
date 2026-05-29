# JNET Billing System

Sistem billing ISP yang terintegrasi dengan JNET Monitoring.

## Prerequisites

- Node.js 20+
- MySQL 8.0+
- PM2 (`npm install -g pm2`)
- JNET Monitoring running on port 9494

## Setup

### 1. Database

```bash
mysql -u root -p < database_setup.sql
```

Lalu buat user MySQL:
```sql
CREATE USER 'billing_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON jnet_billing.* TO 'billing_user'@'localhost';
FLUSH PRIVILEGES;
```

Setelah itu, update password admin di tabel `admin_users`:
```bash
node -e "const b=require('bcryptjs');b.hash('Admin1234!',12).then(h=>console.log(h))"
```
Copy hash dan jalankan:
```sql
UPDATE admin_users SET password_hash='<hash>' WHERE email='admin@jnet.local';
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env dengan nilai yang benar
```

Edit `.env`:
- `JWT_SECRET` — random string 32+ chars
- `DB_PASSWORD` — password MySQL
- `JNET_API_TOKEN` — JWT token admin dari JNET Monitoring (login ke JNET, copy token)
- `JNET_DEFAULT_DEVICE_ID` — Device ID MikroTik di JNET

### 3. Frontend

```bash
cd next
npm install
cp .env.local.example .env.local
# Edit .env.local
```

Build untuk production:
```bash
npm run build
```

### 4. Jalankan dengan PM2

```bash
# Dari root directory JNET_Billing
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## URLs

- Admin Panel: `http://localhost:3001/login` (atau `https://billing.j-net.my.id/login`)
- Client Portal: `http://localhost:3001/portal/login`
- Backend API: `http://localhost:8080`

## JNET API Integration Notes

### Endpoint yang Digunakan

| Purpose | Method | Endpoint |
|---------|--------|----------|
| PPPoE Secrets | GET | `/api/pppoe/secrets?deviceId=<id>` |
| Isolate | POST | `/api/pppoe/secrets/:id/isolate?deviceId=<id>` |
| Unisolate | POST | `/api/pppoe/secrets/:id/unisolate?deviceId=<id>` |
| Clients | GET | `/api/clients` |
| WA Send | POST | `/api/bot/test-message` |
| Bot Status | GET | `/api/bot/qr` |

### JNET Token Renewal

Jika JNET API mengembalikan error "JNET_TOKEN_EXPIRED":
1. Login ke JNET Monitoring admin
2. Copy JWT token dari browser (cookie `token`)
3. Panggil: `POST /api/jnet/update-token` dengan body `{ "token": "<new_token>" }`

Atau restart backend setelah update `JNET_API_TOKEN` di `.env`.

### WA Number Format

Sistem otomatis normalize: `08xx` → `628xx`, `62xx` → tetap `62xx`.
WA Bot menerima format JID: `62xxx@s.whatsapp.net`.

### PPPoE Secret ID

Format: `*<angka>` (contoh: `*1`, `*42`). Disimpan di `billing_subscriptions.jnet_pppoe_secret_id`.
Diperlukan bersama `device_id` untuk operasi isolate/unisolate.

## Cron Jobs

Berjalan setiap hari pukul 08:00 WIB (Asia/Jakarta):
- **H-7**: Kirim reminder WA 7 hari sebelum jatuh tempo
- **H-3**: Kirim reminder WA 3 hari sebelum jatuh tempo  
- **H-0**: Kirim reminder WA pada hari jatuh tempo
- **Auto-isolate**: Tandai OVERDUE dan isolasi pelanggan yang belum bayar

## Development

```bash
# Backend
cd backend && npm run dev

# Frontend
cd next && npm run dev
```
