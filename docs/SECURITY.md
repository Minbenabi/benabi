# Keselamatan

- **Deny-by-default** dalam `firestore.rules` dan `storage.rules`.
- **Peranan** melalui Firebase Custom Claims, ditetapkan di pelayan sahaja (`scripts/set-role.ts`). Tuntutan hanya ditetapkan kepada `true`; kehadiran kunci = peranan dimiliki.
- **Gate kritikal di pelayan:** umur kanon & kelulusan watak (pengasas), pakaian Baba (songkok hitam + batik), penerbitan episod (pengasas + Jawi + ilmiah), kelulusan kos AI (pengasas), tiada kunci API dalam Firestore, rekod semakan tidak boleh diubah.
- **Storage:** rujukan keluarga — muat naik pengasas, baca Director/Designer sahaja; produk premium tidak boleh dibaca terus (signed URL selepas semakan hak milik — Fasa 4); aset awam hanya `public/comics/{covers,previews,promotions,thumbnails}`.
- **Rahsia:** Google Cloud Secret Manager. `.env*` dalam `.gitignore`.
- **App Check:** aktifkan reCAPTCHA Enterprise untuk web sebelum production (Fasa 6).
- **Audit:** `characterVersions`, `characterApprovals`, `publicationApprovals`, `*Reviews` immutable; `auditLogs` pelayan sahaja.

## Ujian
- `npm test` — 22 ujian unit logik (umur, pakaian Baba, kesinambungan, gate aliran kerja, prompt).
- `npm run test:rules` — ujian Security Rules terhadap Emulator Suite (`tests/rules/`). **Memerlukan Java 21+.** Keputusan 2026-12-07: **12/12 lulus**. Ujian hujung-ke-hujung Studio pada emulator juga lulus, termasuk penafian akses tanpa log masuk kepada rujukan peribadi (HTTP 403) — lihat PROJECT_STATUS.md.

## Fasa 2
- Peranan laman: `admin`, `editor`, `jawiReviewer`, `scholarReviewer`; `founder`/`superAdmin` memegang semua. Semakan tuntutan guna `token.get(r, false)`.
- Borang awam ditulis oleh Admin SDK sahaja; IP mentah tidak disimpan.
- `refreshPublic` mengesahkan ID token dan peranan sebelum `updateTag`.
- Pautan profil hanya `https://` (klien + rules); artikel dirender sebagai nod teks React (tiada HTML mentah).
- 24/24 ujian rules lulus (2026-12-07).

## Had diketahui
- Penguatkuasaan peranan per-langkah `turathAdaptations` di klien sahaja (koleksi terhad kepada pasukan produksi). Dirancang: Cloud Function.
- Sejarah `history[]` episod ditulis klien; untuk audit yang tidak boleh dipalsukan, pindahkan ke Cloud Function + `auditLogs`.
