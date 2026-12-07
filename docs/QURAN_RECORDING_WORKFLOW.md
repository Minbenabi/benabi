# BENABI QURAN — Aliran Kerja Rakaman

## Status
`Dalam Rakaman → Dimuat Naik → Semakan Audio → Semakan Tajwid → Diluluskan → Diterbitkan` (+ `Diarkibkan`). “Belum Dirakam” = tiada dokumen yang meliputi ayat tersebut.

| Pergerakan | Siapa (dikuatkuasa Security Rules) |
|---|---|
| Rakaman ↔ Dimuat Naik ↔ Semakan Audio → Semakan Tajwid | `quranEditor` |
| Semakan Tajwid → Diluluskan / kembali ke Dimuat Naik | `tajwidReviewer` |
| Diluluskan → Diterbitkan, Diterbitkan → tarik balik | founder / superAdmin / admin |
| Arkib | editor (penerbit untuk rakaman yang diterbitkan) |

- Peringkat tidak boleh dilangkau (cth. Dimuat Naik → Diterbitkan ditolak).
- Rakaman Diluluskan/Diterbitkan **dikunci**: bukan-penerbit hanya boleh menukar status (hantar semula untuk semakan).
- Setiap keputusan semakan ditulis ke `quranRecordings/{id}/reviews` (append-only) dalam batch yang sama. Meminta pembetulan **wajib** ada nota.
- Fail strim baharu → versi +1, sejarah versi disimpan, dan rakaman kembali melalui semakan.

## Langkah dalam Studio (`/admin/quran-studio`)
1. **Rakaman baharu** → tajuk, jenis (surah/juzuk/petikan), tarikh.
2. Muat naik fail strim **MP3/M4A** (wajib) dan induk **WAV/FLAC** (pilihan, peribadi).
3. **Analisis teknikal** (pelayar, fail ≤ 150 MB): tempoh, kadar sampel, saluran, puncak dBFS, RMS dBFS, sampel clipping, senyap awal/akhir. Bukan LUFS; tidak menilai bacaan.
4. **Segmen**: surah + ayat dari/hingga + masa mula/tamat yang **ditentukan dengan mendengar** (butang ▶ memainkan segmen untuk semakan). Butang “Isi julat Juzuk N” hanya mengisi julat ayat kanonik — masa tetap perlu dimasukkan manusia.
   Validasi: julat ayat dalam had metadata, susunan mushaf, tiada pertindihan masa, tidak melebihi tempoh fail.
5. Hantar ke Semakan Audio → Semakan Tajwid → Diluluskan → **Terbitkan kepada umum**.

## Pemprosesan audio
Simpan induk asal. Tiada pemprosesan agresif (noise reduction berat, auto-tune, pemampatan melampau). Sebarang suntingan mesti disemak semula. Cadangan eksport strim: MP3 128–192 kbps atau AAC/M4A 96–128 kbps, mono jika rakaman mono.

## Cap masa ayat (masa depan)
Ulangan ayat demi ayat dan penonjolan ayat hanya akan dibina apabila setiap cap masa ayat dimasukkan dan disahkan manusia (`quranVerseTimestamps`). Tidak dianggar secara automatik.
