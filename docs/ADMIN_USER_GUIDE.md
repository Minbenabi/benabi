# Panduan Pengguna Admin — Comic Studio

URL: `/admin/comic-studio` (tidak diindeks enjin carian).

## Akses
1. Log masuk dengan Google atau e-mel.
2. Pengasas memberi peranan: `npm run role -- emel@contoh.com comicWriter` (atau beberapa: `comicDirector,characterDesigner`). Pengguna perlu log keluar dan masuk semula.
3. Peranan: Pengasas, Super Admin, Comic Director, Comic Writer, Illustrator, Character Designer, Jawi Editor, Turath Researcher, Academic Reviewer, Comic Editor, Publisher.

## Tugasan biasa
| Tugas | Halaman | Siapa |
|---|---|---|
| Lengkapkan ciri watak, prompt | Character Bible → watak | Director, Designer, Writer |
| Ubah umur kanon, kebenaran, luluskan visual | Character Bible → watak | Pengasas |
| Muat naik & luluskan gambar rujukan | Character Bible → Perpustakaan rujukan | Pengasas |
| Tambah corak batik | Koleksi Batik Baba | Director, Designer |
| Luluskan corak (jadi pakaian Baba) | Koleksi Batik Baba | Director / Pengasas |
| Cadang watak tambahan | Kelulusan Watak Tambahan | Director, Writer, Designer |
| Putuskan cadangan | Kelulusan Watak Tambahan | Pengasas |
| Tambah/lulus lokasi | Perpustakaan Lokasi | Director, Designer, Illustrator / Director |
| Jejak adaptasi kitab | Adaptasi Turath | Pasukan; langkah semakan ikut peranan |
| Cipta & gerakkan episod, luluskan gate | Episod & Siri | ikut peringkat & gate |

## Tiada butang palsu
Semua butang menulis ke Firestore/Storage sebenar. Jika tindakan ditolak, mesej ralat menerangkan sebabnya (peraturan aliran kerja atau Security Rules).
