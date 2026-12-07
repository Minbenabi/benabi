# Panduan Cloud Storage BENABI

Peraturan: `storage.rules`. Ujian: `tests/rules/*.rules.test.ts` (`npm run test:rules`).

| Laluan | Baca | Tulis |
|---|---|---|
| `public/**` | Awam | editor/admin, imej < 10 MB |
| `public/quran/streaming/{rec}/{file}` | Awam | **penerbit sahaja**, MP3/M4A/AAC < 300 MB; dipadam semasa tarik balik |
| `private/quran/master-recordings/{rec}/{file}` | Staf Quran | `quranEditor`, WAV/FLAC/MP3/M4A < 2 GB |
| `private/quran/review-recordings/…`, `draft-recordings/…` | Staf Quran | `quranEditor`, MP3/M4A/AAC < 300 MB |
| `private/quran/**` padam | — | penerbit |
| `documents/public/{file}` | Awam | admin, PDF < 20 MB |
| `protected/**`, `private/products/**` | Tiada (signed URL dari pelayan) | editor / publisher |
| `private/comics/characters/**` | comicDirector, characterDesigner | founder |
| Lain-lain | Ditolak | Ditolak |

## Nota penting
- **URL muat turun bertoken** (`getDownloadURL`) memintas Security Rules. Ia hanya dijana untuk fail **awam** (`public/quran/streaming`). Pratonton fail semakan dalam Studio menggunakan `getBlob` (tertakluk kepada peraturan), bukan URL bertoken.
- Audio yang distrim boleh disimpan oleh pengguna secara teknikal — dinyatakan di `/quran/downloads`. Jika muat turun dimatikan, tiada pautan muat turun dipaparkan.
- `temp/quran/processing/` belum digunakan (tiada pemprosesan pelayan).
- Memadam rekod rakaman tidak memadam fail peribadinya secara automatik — bersihkan melalui konsol jika perlu.
