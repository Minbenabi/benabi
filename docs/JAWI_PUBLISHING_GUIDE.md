# Panduan Penerbitan Jawi

Setiap buku dan komik BENABI mempunyai **edisi Rumi dan edisi Jawi**. Satu pembelian = kedua-dua edisi apabila tersedia.

## Seni bina lapisan
Ilustrasi **sama** untuk kedua-dua edisi. Lapisan dipisahkan: background · illustration · character · speech bubble · dialogue · narration · sound effect · educational reference. Menukar dialog **tidak** memerlukan penjanaan semula ilustrasi.

Setiap `DialogueLine`: `rumi`, `jawi`, `jawiStatus` (`missing → draft_ai → draft → reviewed → approved`), `arabic` (pilihan), `contentType`, `sourceRefId`.

## Pemaparan
Unicode sebenar · pembentukan huruf Arab · `dir="rtl"` · `lang="ms-Arab"` · tanda baca betul · aksara Jawi tepat (چ ڠ ڤ ڽ ۏ ݢ ک) · susunan bacaan betul · font dibenamkan dalam PDF · boleh dibaca di telefon. **Tiada text reversal CSS.** Font laman: Noto Naskh Arabic.

## Aliran
Rumi Draft → Rumi Review → Jawi Draft → Jawi Editorial Review → Scholarly Review → Final Approval → Publishing. Transliterasi AI = **draf awal sahaja** (`draft_ai`). Pedoman ejaan Jawi DBP. Tiada penerbitan Jawi tanpa semakan Jawi Editor (gate `jawiApproved`).

## Rujukan ejaan Jawi (wajib)
**e-Munsyi Jawi — https://emunsyijawi.sistemguru.my/** (berpandukan Pedoman Umum Ejaan Jawi DBP). Arahan pengasas, 2026-12-07: sentiasa rujuk laman ini untuk tulisan Jawi.

- Semak setiap teks Jawi (teks laman, tajuk buku, dialog komik) dengan **Tukar** (Rumi→Jawi) atau **Semak** sebelum diterbitkan atau dikodkan terus.
- Lihat cip sumber setiap perkataan: DBP / DSKP / Kata tugas / Munsyi Dewan = boleh dipakai; **Anggaran** atau **Terbuka** = mesti disemak manusia (Jawi Editor) sebelum `approved`.
- Ikut gaya huruf e-Munsyi: **ک** dan **ݢ** (bukan ك / ڬ).
- Jangan mencipta ejaan Jawi sendiri; jika e-Munsyi tiada entri, tandakan `draft` dan rujuk Jawi Editor.

### Log semakan
| Tarikh | Teks Rumi | Jawi | Sumber e-Munsyi | Lokasi |
|---|---|---|---|---|
| 2026-12-07 | Membina Generasi Rabbani | ممبينا ݢينراسي رباني | Membina: DBP · Generasi: DBP · Rabbani: Munsyi Dewan | `src/app/page.tsx` (dibetulkan daripada ݢنراسي) |

Teks Arab (القرآن الكريم, أيها الولد) ialah bahasa Arab, bukan ejaan Jawi Melayu — tidak tertakluk kepada semakan ini.

## Jawi sebagai bahasa lalai laman (2026-12-07)
Arahan pengasas: tulisan Jawi menjadi bahasa lalai. Pengunjung boleh memilih Rumi, العربية atau English melalui butang bahasa di pengepala.

- Teks antara muka: `src/lib/i18n/dict.ts` (Rumi, English, Arab) dan `src/lib/i18n/jawi.ts` (Jawi).
- **Semua 117 rentetan Jawi ditukar menggunakan e-Munsyi (Tukar Rumi → Jawi)**, bukan ditaip sendiri. Perkataan yang ditandakan **Anggaran** atau **Terbuka** oleh e-Munsyi perlu disemak oleh Jawi Editor:
  - Anggaran: turath (تورته), platform (ڤلتفورم), viral (ۏيرل)
  - Terbuka: hubungi, troli, tukar, semuanya, al-Ghazali, terokai, dihantar, sekali-sekala, tutup, dijana
- Perkataan Latin dikekalkan: BENABI, Benabi, AI, e-Munsyi, dan nama peribadi.
- Untuk menambah atau mengubah teks:
  1. Kemas kini `ms` dalam `dict.ts`.
  2. Tukar teks itu di e-Munsyi.
  3. Kemas kini `jawi.ts`, kemudian semak cip sumber setiap perkataan.
- Terjemahan English dan Arab ialah **draf** dan perlu disemak oleh pengasas atau penyemak bertauliah.
- Liputan setakat ini: pengepala, pengaki, halaman utama dan sembang Benabi. Halaman lain masih dalam Rumi. Di dalam susun atur RTL, teks Rumi itu kekal dipaparkan dari kiri ke kanan.

### Log semakan (tambahan)
| Tarikh | Teks | Sumber e-Munsyi | Lokasi |
|---|---|---|---|
| 2026-12-07 | 117 rentetan UI (98% bersumber kamus) | DBP / DSKP / kata tugas; 13 perkataan Anggaran/Terbuka (senarai di atas) | `src/lib/i18n/jawi.ts` |
| 2026-12-07 | cawan, bunga, pena, nyamuk, video, guru (kad huruf Jawi) | DBP | `src/components/benabi/jawi-cards.tsx` |
