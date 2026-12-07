# Panduan Adaptasi Turath

## Integriti ilmiah — bezakan dengan jelas
Teks asal kitab · terjemahan · huraian ulama · penjelasan editorial · adaptasi kontemporari · dialog fiksyen · aplikasi kehidupan moden.

Dalam model data, setiap baris dialog mempunyai `contentType`: `fiction | quran | hadith | turath_quote | translation | editorial`. Selain `fiction`/`editorial`, `sourceRefId` yang menunjuk ke `sourceReferences` **wajib** — jika tiada, engine menanda `UNSOURCED_RELIGIOUS_TEXT` (*Memerlukan Semakan Ilmiah*).

**Jangan cipta:** ayat al-Quran, hadis, kata-kata ulama, nombor halaman, petikan kitab, rujukan ilmiah atau pandangan fiqh. Jangan gambarkan dialog fiksyen sebagai kata-kata sebenar ulama.

## Sumber
Ayyuhal Walad & Bidayatul Hidayah (al-Ghazali), Ihya' Ulum al-Din (bab terpilih), Riyad al-Salihin (al-Nawawi), al-Adab al-Mufrad (al-Bukhari), Mukhtasar Minhaj al-Qasidin (Ibn Qudamah), Ta'lim al-Muta'allim (al-Zarnuji) dan kitab lain yang diluluskan.

**Hak cipta:** teks asal klasik berbeza daripada edisi moden (tahqiq, terjemahan, susunan) yang mungkin dilindungi. Rekod edisi, penerbit, tahun dan `copyrightStatus` bagi setiap sumber (`sourceCopyrightRecords`).

## Aliran 24 langkah
Lihat `TURATH_STEPS` dalam `src/lib/comics/workflow.ts` dan halaman `/admin/comic-studio/turath`. Langkah semakan memerlukan peranan tertentu: Verify original text (Turath Researcher/Academic Reviewer), Review translation & Scholarly review (Academic Reviewer), Jawi review (Jawi Editor), Visual continuity (Director/Designer), Final editorial (Comic Editor), Founder approval & Publication (Pengasas/Publisher). Langkah mesti diselesaikan mengikut turutan; "Semak semula" membuka semula langkah selepasnya. Setiap tindakan direkod (pengguna, masa, nota).

> Had semasa: penguatkuasaan peranan per-langkah adaptasi dibuat di klien; Firestore rules menghadkan koleksi kepada pasukan produksi sahaja. Penguatkuasaan per-langkah di pelayan (Cloud Function) dijadualkan Fasa 2. Gate penerbitan episod **sudah** dikuatkuasa di pelayan.

## Siri perdana (cadangan)
*Ayyuhal Walad — Nasihat Imam al-Ghazali untuk Generasi Digital*, 15 cadangan episod. Tajuk ialah adaptasi kontemporari, **bukan** tajuk bab asal.
