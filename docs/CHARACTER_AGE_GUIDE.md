# Panduan Umur Watak

| Watak | Umur | Visual | Dialog (`dialogueBand`) | Had perkataan/baris* |
|---|---|---|---|---|
| Baba | 35 | Lelaki dewasa ~35, tidak terlalu tua/muda | adult | 80 |
| Mama | 31 | Wanita dewasa ~31 | adult | 80 |
| Maryam | 9 | Kanak-kanak 9 tahun; lebih matang daripada adik-adik; **bukan remaja** | child_9 | 35 |
| Sofiya | 7 | Lebih muda daripada Maryam, lebih tua daripada Syaima | child_7 | 22 |
| Syaima | 4 | Proporsi prasekolah, paling kecil | preschool | 12 |

\*Heuristik dalam `checkDialogueAge()` — menanda untuk semakan manusia; istilah akademik (epistemologi, paradigma, metodologi…) pada dialog kanak-kanak juga ditanda.

## Peraturan
- Umur **tidak** berubah mengikut tarikh semasa. Umur asas ialah umur pada permulaan BENABI Comic Universe.
- Perubahan umur asas: pengasas sahaja (Firestore rules + amaran UI). Engine menanda `CANONICAL_AGE_MISMATCH` jika data berbeza daripada kanon.
- Episod masa lalu/hadapan: gunakan `familyTimelines` (pengasas sahaja) — umur fiksyen bagi episod itu, tanpa mengubah umur kanon.
- Jangan tetapkan ukuran ketinggian sebenar; gunakan `heightReference` relatif berdasarkan rujukan yang diluluskan.
- Family Lineup Sheet (`view: family_lineup`) menunjukkan perbezaan ketinggian relatif, proporsi kepala & badan, wajah dan pakaian.
