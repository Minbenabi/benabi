# BENABI — Sistem Reka Bentuk ("Quiet Luxury Islamic Editorial")

Dikemas kini: 2026-12-07. Sumber kod: `src/app/globals.css` (token), `src/app/layout.tsx` (fon).

## 1. Warna

| Token Tailwind | Hex | Peranan |
|---|---|---|
| `forest` | #14382D | Deep Forest Emerald — butang utama, teks aksen pada ivory |
| `emerald-deep` | #092C24 | Midnight Emerald — seksyen imersif, Al-Quran, pemain audio |
| `ivory` | #F6F3EA | Warm Ivory — latar editorial utama |
| `gold` | #D9BC7C | Champagne Gold — **jarang**; aksen pada latar gelap sahaja. Jangan untuk teks kecil di atas ivory (kontras gagal) |
| `gold-deep` | #8A6D33 | Teks keluarga emas yang lulus AA di atas ivory |
| `ink` | #171C19 | Ink Black — teks utama |
| `stone` | #D8D4C9 | Warm Stone — garis/latar sekunder |
| `olive` / `sand` / `warmgrey` / `navy` | #5F6446 / #EBE4D3 / #8A877F / #0B192B | Sekunder |

Pemboleh ubah semantik (`bg`, `surface`, `fg`, `muted`, `line`, `accent`) bertukar dalam mod gelap.
Mod gelap = hitam-zamrud (#0D1512), bukan hitam tulen; emas hanya sebagai aksen.

Kontras (dikira): `muted` #565B55 atas ivory ≈ 6:1; emas atas #092C24 ≈ 8:1; `muted` gelap #A3AAA3 atas #0D1512 ≈ 8:1.

## 2. Tipografi (4 keluarga sahaja)

| Peranan | Fon | Nota |
|---|---|---|
| Serif editorial | **Newsreader** (opsz) | Tajuk, nama, nombor |
| Sans | **Instrument Sans** | Teks badan, UI |
| Arab (al-Quran, nama surah) | **Amiri** | Naskh klasik. `.arabic`, `lang="ar" dir="rtl"` |
| Jawi | **Noto Naskh Arabic** | `.jawi`, `lang="ms-Arab"` |

**Liputan glyph Jawi disahkan** (2026-12-07) dengan membaca jadual `cmap` fail TTF rasmi Google Fonts:
چ ڠ ڤ ڽ ۏ ݢ ک — ✓ untuk Amiri dan Noto Naskh Arabic. Dalam pelayar, setiap huruf Jawi dilukis berbeza daripada huruf asasnya (bukan kotak “tofu”).

## 3. Prinsip susun atur

- Asimetri 12 lajur (cth. 7 + 5, 4 + 7) — bukan grid tiga lajur berulang.
- Pembuka seksyen: `Kicker` = nombor serif + label huruf besar di atas garis rambut.
- Garis 1px (`border-line`) menggantikan kad. Kad hanya apabila benar-benar perlu.
- **Jejari bucu terpilih:** butang/input 2px; bulat hanya untuk ikon dan butang main audio.
- Tiada gradien hiasan, neon, glassmorphism, blob, emoji, statistik/testimoni/logo palsu.
- Ruang putih yang murah hati: seksyen `py-20 lg:py-28`.

## 4. Komponen

`btn-primary` (forest, segi empat), `btn-ghost` (garis), pautan bergaris bawah (`border-b border-fg/40`), `Kicker`, senarai bergaris (`divide-y divide-line`), `quran-range` (garis 3px, tiada bentuk gelombang palsu).

## 5. Mesra remaja & belia (13–17, 18–30)

Ayat pendek, CTA jelas, saiz teks badan ≥ 16px, mobile-first, laluan pembelajaran mengikut umur (Akademi). Gaya editorial yang tenang tidak bermakna padat — utamakan kebolehbacaan.

## 6. Belum diselaraskan

Halaman lama (Akademi, Kedai, Penerbitan, Turath, CMS) masih menggunakan sebahagian kad `rounded-2xl/3xl`. Token warna/fon baharu sudah terpakai di semua halaman; penyelarasan susun atur mereka ialah kerja seterusnya.
