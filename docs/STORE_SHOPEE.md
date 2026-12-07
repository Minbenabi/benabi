# Kedai BENABI melalui Shopee

Arahan pengasas (2026-12-07): jualan dibuat melalui **dua saluran**, iaitu terus di BENABI.my dan melalui kedai Shopee (nama pengguna Seller Centre: `minbenabi`).

## Cara ia berfungsi
- `/store` memaparkan dua kad dalam empat bahasa, dengan Jawi sebagai bahasa lalai. Teks Jawi ditukar melalui e-Munsyi.
  - **Beli terus**: pembelian di BENABI.my. Kedai Digital, troli dan gerbang pembayaran masih dalam Fasa 4 dan belum dibina.
  - **Shopee**: butang **Lawati kedai** atau **Beli di Shopee** membuka Shopee dalam tab baharu. Bagi pesanan Shopee, bayaran, penghantaran dan pemulangan diuruskan oleh Shopee.
- Pautan Shopee dalam pengaki muncul secara automatik selepas pautan kedai diisi.
- Hanya pautan awam `https://shopee.com.my/...` atau `https://shp.ee/...` diterima (`src/lib/shop/shopee.ts`). Pautan Seller Centre dan halaman log masuk ditolak.

## Langkah pengasas
1. Di Shopee Seller Centre, salin pautan awam kedai anda, contohnya `https://shopee.com.my/<nama-pengguna>`.
2. Tetapkan `NEXT_PUBLIC_SHOPEE_SHOP_URL` di App Hosting (atau dalam `.env.local` semasa pembangunan), kemudian bina semula laman.
3. Selepas sesuatu produk **diterbitkan dan disenaraikan** di Shopee, tambahkannya dalam `shop.products` di `src/lib/site.ts`:
   ```ts
   { title: "Judul sebenar", kind: "book", url: "https://shopee.com.my/...-i.123.456", image: "/store/judul.jpg" }
   ```
   Jangan tambah judul cadangan atau produk yang belum wujud.

## Perlu semakan
- Polisi Privasi, Terma dan Polisi Bayaran Balik sudah dikemas kini untuk menyatakan bahawa pembelian dibuat di Shopee. Masih draf, jadi sila semak.
- Jawi: "د Shopee" dan "ک Shopee" (di/ke diikuti jenama Latin), serta ڤڠهانترن (Terbuka), perlu disemak oleh Jawi Editor.
- Pautan kedai `https://shopee.com.my/minbenabi` disahkan pada 2026-12-07 dan dijadikan nilai lalai dalam `src/lib/site.ts`. Butang di `/store` dan pautan di pengaki sudah diuji.
- Semakan pemasaran ada dalam [SHOPEE_AUDIT_2026-12-07.md](SHOPEE_AUDIT_2026-12-07.md).
