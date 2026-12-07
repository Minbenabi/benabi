# Identiti Visual Wajib Baba

Peraturan wajib untuk semua komik, ilustrasi, animasi, poster dan produk.

| Elemen | Peraturan | Penguatkuasaan |
|---|---|---|
| Umur visual | ~35 tahun | prompt + semakan visual |
| Tutup kepala | **Songkok hitam** sentiasa | `approvedBabaOutfits.headwear == 'black_songkok'` (Firestore rules) + `validateBabaOutfit()` |
| Pakaian | **Baju batik Malaysia premium, lengan panjang** | `garment == 'premium_malaysian_batik'` (rules) + engine |
| Boleh berubah | corak, motif, warna, kombinasi, tekstur fabrik | Koleksi Batik |
| Dalam satu babak | satu pakaian sahaja | `checkSceneWardrobe()` → `BATIK_SCENE_INCONSISTENT` |
| Terlarang (lalai) | kopiah putih, serban, topi, cap, beanie, T-shirt, hoodie, streetwear, singlet, sut, jubah | engine + negative prompt |

Pengecualian memerlukan kelulusan bertulis pengasas (rekod dalam `characterApprovals`).

## Prompt asas wajib
> A distinguished 35-year-old Malaysian Muslim father and educator wearing an elegant premium long-sleeved Malaysian batik shirt with sophisticated Malaysian batik motifs and a traditional black songkok, dignified, warm, wise, approachable, modest, realistic adult proportions, visually consistent facial features based strictly on approved character references, premium cinematic Malaysian Islamic graphic novel illustration.

Ubah hanya ekspresi, posisi badan, motif/warna batik, lokasi, pencahayaan dan keperluan babak. `buildIllustrationPrompt()` menambah pakaian babak dan negative prompt Baba secara automatik.
