# Status Projek — 2026-12-07

## Siap & diuji
### Jawi lalai, avatar Benabi, halaman utama mesra belia (2026-12-07)
- **Empat bahasa**: Jawi (lalai), Rumi, العربية dan English, dengan susun atur RTL untuk Jawi dan Arab. Pilihan pengunjung disimpan dan dipakai sebelum halaman dilukis, jadi tiada kelipan. Teks Jawi ditukar melalui e-Munsyi (rujuk JAWI_PUBLISHING_GUIDE.md). Liputan: pengepala, pengaki, halaman utama dan sembang.
- **Halaman utama baharu**:
  - adegan kartun (bulan sabit, wau, masjid, buku);
  - 6 kad pengembaraan;
  - cincin kemajuan al-Quran (angka sebenar);
  - panel komik Turath;
  - kad huruf Jawi yang boleh diterbalikkan;
  - kad Akademi dan Inovasi;
  - pengasas dalam bahagian "Pengasas" sahaja, dengan ayat legasi.
  - Menu "Profil" ditukar kepada "Pengasas".
- **Avatar Benabi** (pelita, watak bukan manusia) dengan pop-up sambutan dan sembang AI. **Sembang dimatikan** sehingga pengasas meluluskan billing (BENABI_AVATAR.md).
- Diuji dalam pelayar: lalai Jawi/RTL; tukar ke English/LTR; kad Jawi terbalik; sembang memaparkan mesej "belum diaktifkan"; tiada limpahan pada 375px; tsc, eslint, 45 ujian unit dan build lulus.
- Belum diuji: jawapan sebenar Claude API (tiada kunci, belum diluluskan); paparan Arab secara visual penuh; pembaca skrin.

### BENABI QURAN + reka bentuk "Quiet Luxury Islamic Editorial" (2026-12-07)
- **Metadata al-Quran disahkan** (api.quran.com v4): 114 surah, 6,236 ayat, 30 juzuk bersambung, setiap ayat tepat sekali → `src/lib/quran/metadata.ts` + `scripts/verify-quran-metadata.mjs`.
- **Domain**: status aliran kerja, kebenaran pergerakan, validasi segmen, liputan surah/juzuk (lengkap hanya jika setiap ayat diterbitkan), analisis audio PCM.
- **Rules**: `quranRecordings` (+ `reviews` append-only), `quranSettings`; Storage induk/semakan peribadi, salinan strim awam hanya oleh penerbit. Peranan baharu `quranEditor`, `tajwidReviewer`.
- **Pemain berterusan** dalam root layout; **laman awam** /quran, /quran/surah/[1–114], /quran/juz/[1–30], /quran/reciter, /quran/listen, /quran/downloads; sitemap + JSON-LD.
- **Quran Audio Studio** `/admin/quran-studio`: muat naik (strim + induk), analisis teknikal, segmen manual, semakan audio/tajwid, terbit/tarik balik, papan kemajuan, tetapan muat turun.
- **Reka bentuk**: token warna & fon baharu (Newsreader, Instrument Sans, Amiri, Noto Naskh Arabic — liputan Jawi disahkan dari cmap), navigasi utama/sekunder/utiliti baharu, homepage A–K baharu, footer minimum.
- Ujian: **45/45 unit**, **35/35 Security Rules** (12 komik + 12 laman + 11 Quran), `eslint` ✅, `tsc` ✅, `next build` ✅.
- **E2E pada emulator (fail MP3 senyap 30s yang dijana, berlabel UJIAN, dipadam selepas ujian)**: pengguna bukan staf ditolak dari Studio; cipta rakaman → analisis (senyap dikesan betul) → Semakan Audio → (hantar balik tanpa nota disekat) → Semakan Tajwid → Diluluskan → Terbit → muncul di /quran/surah/1 → main (tiada autoplay sebelum klik; Media Session ditetapkan) → navigasi ke /quran/listen tanpa gangguan audio → kelajuan 1.5× → ulangan hafazan 2× dengan jeda → muat semula: dipulihkan dalam keadaan jeda pada 0:12 dan sambung dari situ → tarik balik: URL awam 206 → **404** → padam rekod.
- QA visual: desktop 1440, tablet 768, mudah alih 375, terang & gelap (homepage, /quran); tiada limpahan mendatar pada 12 halaman @375px; huruf Jawi dilukis dengan titik (perbandingan piksel glyph).

### Fasa 2 BENABI.my (2026-12-07)
- **Admin CMS** `/admin/cms`: profil pengasas (CV, kelayakan, jawatan, anugerah, pautan, gambar sebenar + CV PDF), Hab Penyelidikan, artikel (draf/terbit, pratonton), pertanyaan kerjasama (triage). Simpan → `refreshPublic` (Server Action, sahkan ID token + peranan) → `updateTag` → laman awam dikemas kini serta-merta.
- **Laman awam** daripada CMS (fallback ke fakta disahkan dalam `site.ts`): `/portfolio` (BM), `/academic-profile` (EN), `/research` (carian, penapis, sitasi APA), `/insights` + `/insights/[slug]`, `/collaborate`, `/contact`.
- **Akaun awam** `/account`: Google / e-mel, daftar + pengesahan e-mel, set semula kata laluan (tanpa pendedahan akaun), profil.
- **API** `/api/inquiries`: zod, honeypot, persetujuan, had kadar 5/hari (IP & e-mel, cincangan sahaja).
- **Polisi (DRAF, perlu semakan peguam)**: privasi (PDPA), terma, bayaran balik, hak cipta, lesen digital.
- Ujian: **33/33 unit**, **24/24 Security Rules** (12 komik + 12 laman), `eslint` ✅, `tsc` ✅, `next build` ✅.
- Ujian hujung-ke-hujung pada emulator — lulus: log masuk CMS; import & tambah rekod penyelidikan (DOI pada kerja "sedang dijalankan" disekat); simpan profil (pautan `javascript:` disekat) → bio muncul di /portfolio; artikel terlalu pendek disekat → terbit → muncul di /insights dan halaman slug baharu; borang kerjasama (persetujuan, honeypot, had kadar 200×4→429, mesej UI ralat & kejayaan); triage pertanyaan; daftar akaun awam (kata laluan lemah disekat) → sahkan e-mel; pengguna biasa ditolak dari CMS; tiada limpahan mendatar pada 10 halaman @375px.

### Pembetulan hasil ujian Fasa 2
- Tesis Sarjana dipaparkan "Diterbitkan" — **salah**; status baharu `completed` ("Selesai, belum diterbitkan") ditambah (model, rules, APA, seed).
- Guard Studio/CMS tergantung pada "Memuatkan…" jika sesi dibatalkan/akaun dipadam — kini log keluar & papar log masuk.
- Kelas `.icon-btn/.btn-*/.input` di luar `@layer` mengatasi utiliti Tailwind (`hidden` tidak berfungsi → pengepala melimpah di telefon) — dipindah ke `@layer components`.
- Butang "Salin sitasi APA" senyap gagal jika papan klip ditolak — kini papar teks untuk disalin.

### Fasa sebelumnya
- Laman BENABI.my Fasa 1 (homepage, 30+ laluan, tema terang/gelap, Jawi RTL). `npm run build` ✅ `eslint` ✅
- Comic Universe C1: domain model, aliran kerja, Character Consistency Engine, prompt builder — **22/22 ujian unit lulus** (`npm test`).
- Comic Studio UI: papan produksi, Character Bible + editor + rujukan peribadi, Koleksi Batik Baba + continuity checker, kelulusan watak tambahan, lokasi, adaptasi turath (24 langkah), episod (18 peringkat + gate).
- Laman awam `/turath` dan `/turath/keluarga`.
- Firestore & Storage rules untuk semua koleksi Comic Universe; skrip seed dan pemberian peranan.
- **Security Rules: 12/12 ujian lulus** pada Emulator Suite (`npm run test:rules`, Java 21).
- **Ujian hujung-ke-hujung Studio pada emulator (2026-12-07)** — semua lulus tanpa ralat rules:
  - Log masuk e-mel (akaun ujian emulator), peranan Pengasas + Comic Director dipaparkan; papan produksi membaca data langsung.
  - Seed idempotent (5 watak kali pertama, 0 kali kedua).
  - Batik: draf → lulus → `approvedBabaOutfits/baba-{id}` dicipta dengan `black_songkok` + `premium_malaysian_batik`.
  - Watak tambahan: Dicadangkan → Semakan Pengasas → Reka Bentuk → Diluluskan Pengasas → Perpustakaan; watak bukan teras `x-{id}` didaftarkan dan rekod `characterApprovals` ditulis.
  - Episod: dicipta di peringkat Idea dengan semua gate tertutup; maju satu peringkat; gate "Sumber disahkan" diluluskan.
  - Character Bible: simpan versi (v1 → v2); muat naik rujukan peribadi (imej sintetik 1×1, bukan gambar keluarga) → lulus rujukan → lulus visual. Butang lulus visual terkunci sehingga rujukan diluluskan.
  - Fail rujukan peribadi: akses tanpa log masuk → **HTTP 403**.

## Pembetulan hasil ujian
- `storage.rules`: escape regex `+` tidak sah menyebabkan rules Storage gagal dimuatkan — diganti dengan senarai jenis kandungan.
- `storage.rules`: semakan tuntutan `founder`/`superAdmin` kini guna `token.get(..., false)`.
- Skrip seed/peranan dan `admin.ts`: `credential: undefined` ditolak firebase-admin pada emulator — kini hanya ditetapkan jika bukan emulator.
- Medan tajuk episod tidak lagi diisi awal (menyebabkan tajuk tercantum); kini placeholder + cadangan.
- `scripts/firebase-local.mjs`: menetapkan JAVA_HOME dan direktori soket JVM pendek (Windows: ralat "Unable to establish loopback connection"). `npm run test:rules` dan `npm run emulators` menggunakannya.

## Belum diuji
- Quran: rakaman sebenar pengasas (belum ada), fail besar (> 150 MB → analisis dilangkau), muat naik induk WAV/FLAC melalui UI, pemasa tidur hujung masa sebenar, kawalan skrin kunci pada telefon sebenar, peranan `quranEditor`/`tajwidReviewer` melalui UI (diliputi ujian rules).
- Laman rujukan reka bentuk (Kinfolk, Yaqeen, Cambridge, Alafasy, Quran.com, MasterClass, Apple, Dribbble) **tidak dilawati** — lihat VISUAL_REFERENCE_GUIDE.md.
- `notFound()` pada `/insights/[slug]` memulangkan HTTP 200 + `noindex` (tingkah laku streaming Next.js yang didokumenkan), bukan 404.
- Muat naik gambar/CV pengasas melalui CMS (laluan rules diuji; UI belum diklik dengan fail sebenar).
- Polisi TTL Firestore untuk `rateLimits.expireAt` perlu ditetapkan dalam projek sebenar.
- Peranan bukan pengasas melalui UI (contoh: comicWriter cuba meluluskan gate) — diliputi oleh ujian rules, belum diklik dalam UI.
- Log masuk Google, projek Firebase sebenar (`benabi-dev`), App Hosting.

## Belum dibina
Lihat [ROADMAP.md](ROADMAP.md): Turath Digital Library (muat naik/OCR), editor skrip/storyboard/panel/speech bubble, pembaca komik, eksport PDF, kedai & My Library, integrasi AI.

## Menunggu pengasas
Projek Firebase + billing, gambar rujukan & kebenaran, butiran rupa/pakaian Mama & anak-anak, kelulusan visual, pilihan gerbang pembayaran.
