# BENABI QURAN — Metadata

**Fail:** `src/lib/quran/metadata.ts` (dijana, jangan sunting dengan tangan).

## Sumber
api.quran.com v4 (Quran Foundation), diambil 2026-12-07:
- `GET /api/v4/chapters?language=ms` dan `?language=en` — `id`, `name_arabic`, `name_simple`, `translated_name`, `verses_count`, `revelation_place`
- `GET /api/v4/juzs` — `juz_number`, `verse_mapping` (API memulangkan entri berganda bagi setiap juzuk; digabungkan selepas memastikan pemetaan sama)

## Pengesahan yang dijalankan (semua lulus)
- 114 surah, nombor 1..114 mengikut susunan mushaf; data `ms` dan `en` sepadan.
- Jumlah ayat = **6,236**.
- `revelation_place` hanya `makkah`/`madinah`.
- 30 juzuk unik; julat setiap juzuk bersambung tanpa jurang dari 1:1 hingga 114:6, dan **setiap ayat diliputi tepat sekali**; kiraan ayat setiap juzuk sepadan dengan `verses_count` API.
- Ujian unit (`src/lib/quran/quran.test.ts`) mengulangi semakan teras ini pada setiap `npm test`.

## Catatan
- Pengelasan Makkiyyah/Madaniyyah mengikut sumber; sebahagian surah ada khilaf ulama — dinyatakan di halaman `/quran`.
- Nama Melayu ialah terjemahan nama daripada sumber; boleh disemak semula oleh penyemak ilmiah.
- Tiada teks ayat atau terjemahan ayat disimpan. Mushaf digital memerlukan sumber teks yang disahkan dan kebenaran/lesen.

## Menjana semula
Skrip pengesahan (Node) membaca JSON yang dimuat turun sebagai data (tidak dilaksanakan), gagal jika mana-mana semakan di atas gagal, kemudian menulis `metadata.ts`. Skrip: `scripts/verify-quran-metadata.mjs` (arahan penggunaan di bahagian atas fail).
