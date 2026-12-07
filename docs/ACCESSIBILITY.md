# Kebolehcapaian

## Dibina
- Pautan “Langkau ke kandungan”; `:focus-visible` emas pada semua elemen.
- Teks Arab: `lang="ar" dir="rtl"`; Jawi: `lang="ms-Arab"` + `.jawi` (RTL, pembentukan Unicode asli — tiada pembalikan CSS).
- Kontras warna dikira (DESIGN_SYSTEM.md §1); emas tidak digunakan untuk teks kecil di atas ivory.
- Pemain audio: semua butang ada `aria-label`; slider kedudukan dengan `aria-valuetext` (“1:02 daripada 4:30”); butang togol dengan `aria-pressed`; pemain penuh = `role="dialog" aria-modal`, fokus ke butang tutup, Escape menutup, ruang = main/jeda; status hafazan `aria-live`.
- Tab (Surah/Juzuk, Tetapan/Hafazan/Senarai) menggunakan `role="tab"` + `aria-selected`.
- `prefers-reduced-motion` mematikan animasi.
- Grid kemajuan Studio mempunyai teks `sr-only` bagi setiap sel.

## Disemak 2026-12-07
- Tiada limpahan mendatar pada 375px untuk 12 halaman (/, /quran, surah, juzuk, qari, dengar, muat turun, portfolio, research, collaborate, turath, publishing).
- Tangkapan skrin: desktop 1440, tablet 768, mudah alih 375; mod terang dan gelap (homepage, /quran).

## Belum disemak
- Ujian pembaca skrin sebenar (NVDA/VoiceOver), audit axe/Lighthouse automatik, navigasi papan kekunci penuh melalui setiap halaman, perangkap fokus penuh dalam dialog.
