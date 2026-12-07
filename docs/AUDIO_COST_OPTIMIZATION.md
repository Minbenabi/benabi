# Pengoptimuman Kos Audio

> **Tiada harga dinyatakan di sini.** Harga Cloud Storage, egress rangkaian dan CDN berubah mengikut wilayah dan masa. Semak halaman harga rasmi Google Cloud / Firebase pada tarikh keputusan, dan masukkan angka sebenar bersama tarikh dan pautan sumber. Billing **tidak** diaktifkan tanpa kelulusan pengasas; amaran bajet bukan had perbelanjaan.

## Pemacu kos utama
1. **Egress (data keluar)** semasa penstriman — biasanya kos terbesar untuk audio.
2. Storan — kecil berbanding egress (induk WAV paling besar).
3. Operasi (bacaan/tulis objek) dan bacaan Firestore — kecil dengan reka bentuk semasa.

## Langkah yang sudah dibina
- `preload="none"` — tiada bait dimuat sehingga pengguna menekan main.
- Range request — seek tidak memuat turun keseluruhan fail.
- Nama fail berversi + `Cache-Control: immutable` — pelayar menggunakan semula cache.
- Halaman awam di-cache (`use cache` + tag) — Firestore dibaca semasa pembaharuan, bukan setiap pelawat.
- Induk lossless tidak pernah distrim.

## Langkah disyorkan (perlu keputusan)
- Eksport strim pada kadar bit sederhana (cth. AAC 96–128 kbps mono untuk bacaan solo) — anggaran saiz: kadar bit × tempoh (cth. 128 kbps ≈ 0.96 MB/minit).
- Pertimbangkan CDN di hadapan bucket atau hos penstriman lain jika trafik tinggi — **perlu kelulusan & perbandingan harga sebenar**.
- Pindahkan induk lama ke kelas storan arkib (kos dapatan semula berbeza — semak harga).
- Pantau: Cloud Monitoring untuk bait egress bucket, amaran bajet di Billing.

## Templat senario (isi dengan harga sebenar)
| Senario | Pendengaran/bulan | Purata minit | Kadar bit | Egress (GB) | Harga/GB (sumber, tarikh) | Anggaran |
|---|---|---|---|---|---|---|
| Kecil | | | | | | |
| Sederhana | | | | | | |
| Besar | | | | | | |

Egress (GB) ≈ pendengaran × minit × 60 × kadar bit (bit/s) ÷ 8 ÷ 1,000,000,000.
