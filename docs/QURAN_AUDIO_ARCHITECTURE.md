# BENABI QURAN — Seni Bina Audio

```
Pengasas ──(WAV/FLAC induk)──► private/quran/master-recordings/{rec}/…      (staf sahaja, tidak pernah awam)
         ──(MP3/M4A strim)───► private/quran/review-recordings/{rec}/v{n}-… (staf sahaja, semakan)
                                         │  penerbit tekan "Terbitkan"
                                         ▼
                      public/quran/streaming/{rec}/v{n}-…  (baca awam, Cache-Control immutable)
                                         │
Firestore quranRecordings/{rec}: status=published, streamingPath, streamingUrl
                                         │  refreshPublic(["quran"]) → updateTag("quran:recordings")
                                         ▼
Laman awam (Server Components, "use cache") → <PlayButton> → pemain dalam root layout
```

## Keputusan
- **Tiada binari audio dalam Firestore.** Firestore menyimpan metadata, segmen, analisis, laluan.
- **Salinan awam wujud hanya semasa diterbitkan** — dikuatkuasa oleh Security Rules: `status == 'published'` ⇔ `streamingPath != ''`. Tarik balik = kemas kini dokumen + padam objek awam (diuji: URL awam 206 → 404).
- Nama fail berversi (`v{n}-`) membolehkan `Cache-Control: public, max-age=31536000, immutable`.
- **Range request** disokong oleh Cloud Storage (diuji: respons 206 Partial Content) → seek pantas, tiada muat turun penuh.
- `preload="none"`: tiada bait dimuat sehingga pendengar menekan main.
- Halaman awam membaca Firestore melalui Admin SDK (bukan klien), di-cache dengan tag; satu bacaan Firestore bagi setiap pembaharuan cache, bukan setiap pelawat.
- Selepas terbit/tarik balik, laman awam dikemas kini dalam beberapa saat (permintaan pertama mungkin masih menerima versi lama sementara versi baharu dijana — tingkah laku cache Next.js).

## Model data — lihat DATABASE_SCHEMA.md (bahagian Quran)
Koleksi yang dibina: `quranRecordings` (+ `reviews` append-only), `quranSettings`. Segmen disimpan **dalam** dokumen rakaman (≤ 300) dan bukannya koleksi `quranAudioSegments` berasingan — satu bacaan, validasi atomik. Koleksi cadangan lain dalam arahan (bookmarks, playlists, listeningSessions, verseTimestamps…) belum diperlukan; data pendengar berada di localStorage.

## Transkod
Pelayar tidak boleh mentranskod WAV→MP3 dengan boleh dipercayai. Fail strim dimuat naik berasingan oleh editor (dieksport dari perisian audio). Transkod automatik memerlukan Cloud Functions + ffmpeg (pelan Blaze) — **tidak diaktifkan tanpa kelulusan**.
