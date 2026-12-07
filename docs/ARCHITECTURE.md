# BENABI.MY — Seni Bina & Pelan Pembangunan

## 1. Keputusan teknikal

| Lapisan | Pilihan | Sebab |
|---|---|---|
| Frontend | Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind v4 | SSR/static shell untuk SEO, prestasi mudah alih |
| Hosting | **Firebase App Hosting** | Menyokong Next.js SSR secara asli, Cloud Run di belakang, GitHub rollouts. Tidak perlu Hosting + Functions berasingan |
| Database | Cloud Firestore | Seperti diminta; tiada DB tambahan |
| Auth | Firebase Auth (Google, e-mel/kata laluan, pengesahan e-mel, reset, MFA untuk admin) | Peranan melalui Custom Claims |
| Fail | Cloud Storage — `public/`, `documents/public/`, `protected/`, `editorial/` | Kandungan berbayar tidak pernah dibaca terus; dihantar melalui signed URL selepas semakan hak milik |
| Server | Route Handlers Next.js + Admin SDK; Cloud Functions untuk webhook pembayaran, e-mel, double opt-in | |
| Rahsia | Google Cloud Secret Manager (`firebase apphosting:secrets:set`) | Tiada kunci dalam repo |

## 2. Projek Firebase (berasingan daripada Meta Didik, SistemGuru.My, KOMAU.my)

`benabi-dev` · `benabi-staging` · `benabi-production` — lihat `.firebaserc`.

## 3. Model data Firestore

```
siteContent/{section}           kandungan homepage (CMS)
profile/{doc}                   profil pengasas, kelayakan, pengalaman, pautan (CMS)
research/{id}                   title, authors[], abstract, keywords[], year, status
                                (proposed|ongoing|submitted|accepted|published), doi?, journal?,
                                apa, url?, pdfPath?, category, collaborators[], visibility
articles/{id}                   status (draft|published), slug, body, publishedAt
books/{id}                      titleRumi, titleJawi, titleEn?, author, editor, reviewer,
                                coverRumi, coverJawi, synopsis, toc[], previewPath, pages,
                                edition, price, isbn?, sources[], licence, formats[],
                                status (draft|editorial_review|jawi_review|approved|
                                        coming_soon|published|archived),
                                editions: { rumi: {status, filePath}, jawi: {status, filePath} },
                                review: {...}
  └ editorialLog/{entry}        jejak audit semakan (append-only)
turathSeries/{series}/episodes/{ep}
                                kitab, pengarang, petikanAsal, terjemahan, rujukanEdisiHalaman,
                                penjelasan, panelComic[], aplikasiRemaja, status
courses/{id}/lessons/{id}       kandungan pelajaran dihantar oleh server selepas semakan hak milik
products/{id}                   senarai kedai (hanya yang diterbitkan)
orders/{id}                     ditulis oleh server sahaja (webhook pembayaran)
users/{uid}                     profil; subkoleksi entitlements (server sahaja),
                                bookmarks, highlights, notes, progress (milik pengguna)
newsletterSubscribers/{sha256(email)}   status pending→confirmed, rekod persetujuan
inquiries/{id}                  borang kerjasama profesional
```

Peraturan lengkap: `firestore.rules`, `storage.rules`.

## 4. Aliran editorial (Rumi → Jawi)

Draf Rumi → Semakan Rumi → Transliterasi Jawi (AI boleh bantu draf) → Semakan Jawi (DBP) → Semakan Ilmiah → Kelulusan Editor → Penerbitan.
AI **tidak boleh** menerbitkan secara automatik — status `published` hanya boleh ditetapkan oleh peranan `editor`/`admin`, dan setiap langkah direkod dalam `editorialLog`.

Teks Jawi dipaparkan dengan `dir="rtl"`, `lang="ms-Arab"`, font Noto Naskh Arabic (liputan glyph Jawi disahkan) dan pembentukan huruf Unicode asli — tiada pembalikan teks CSS.

## 4a. BENABI Comic Universe

Modul dalam aplikasi yang sama (bukan platform berasingan): logik domain di `src/lib/comics/` (`canon.ts`, `workflow.ts`, `consistency.ts`), Comic Studio di `/admin/comic-studio/*` (klien, Firebase Auth + Firestore + Storage terus, dilindungi Security Rules), laman awam `/turath`. Skema penuh: [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md). Keselamatan: [SECURITY.md](SECURITY.md). Gambaran: [COMIC_UNIVERSE.md](COMIC_UNIVERSE.md).

## 4b. BENABI QURAN

Metadata disahkan di `src/lib/quran/metadata.ts`; domain di `src/lib/quran/model.ts`; data awam (Admin SDK, `use cache`, tag `quran:recordings`) di `src/lib/quran/data.ts`; pemain berterusan `src/components/quran/player.tsx` dalam root layout; laman `/quran/*`; studio `/admin/quran-studio`. Butiran: [QURAN_PLATFORM.md](QURAN_PLATFORM.md), [QURAN_AUDIO_ARCHITECTURE.md](QURAN_AUDIO_ARCHITECTURE.md), [FIREBASE_STORAGE_GUIDE.md](FIREBASE_STORAGE_GUIDE.md). Reka bentuk: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

## 5. Fasa pembangunan

| Fasa | Skop | Status |
|---|---|---|
| 1 | Asas projek, sistem reka bentuk, homepage 12 seksyen, semua laluan, Firebase config, Security Rules, API buletin | **Siap (dalam repo ini)** |
| 2 | Firebase Auth + akaun, Admin CMS (profil, penyelidikan, artikel), /portfolio, /academic-profile (EN), Hab Penyelidikan, borang kerjasama, halaman polisi | **Siap** |
| 2.5 | BENABI QURAN + reka bentuk editorial baharu | **Siap** |
| 3 | Penerbitan Rumi/Jawi, aliran editorial, pembaca e-book (PDF/EPUB, bookmark, highlight, nota, mod bacaan), Komik Turath, Perpustakaan Jawi, carian | |
| 4 | Kedai digital, troli, checkout, gerbang pembayaran Malaysia (perlu keputusan anda), hak milik, Perpustakaan Saya | |
| 5 | BENABI Academy (LMS): kursus, video, kemajuan, sijil | |
| 6 | Locale routing (ms / en), SEO lanjutan, Analytics, App Check, ujian, pelancaran production | |

## 6. Kos & bil

- App Hosting, Cloud Functions dan Secret Manager memerlukan **pelan Blaze (bayar ikut guna)**. Billing **tidak** diaktifkan tanpa kelulusan pengasas.
- `apphosting.yaml` ditetapkan `minInstances: 0`, `maxInstances: 4` untuk mengehadkan kos.
- Sediakan **budget alert** di Google Cloud Billing (cth. RM20/bulan). **Amaran bajet bukan had perbelanjaan automatik** — ia hanya menghantar notifikasi.

## 7. Menjalankan secara tempatan

```powershell
npm install
copy .env.example .env.local
npm run dev                      # http://localhost:3000
npm run emulators                # firebase-tools tempatan + Java 21; UI di :4000
npm run test:rules               # 35 ujian Security Rules
```

## 8. Kandungan & integriti

- Hanya maklumat yang disahkan pengasas dipaparkan (`src/lib/site.ts` = kandungan sandaran sehingga CMS siap).
- Tiada gelaran Dr./Prof., DOI, jurnal atau anugerah yang tidak disahkan.
- Pautan LinkedIn / ORCID / ResearchGate / Scholar disembunyikan sehingga diisi.
- Gambar pengasas: gambar sebenar sahaja, dimuat naik ke `public/founder/` — tidak diubah dengan AI.
- Judul buku & episod Turath dilabel **Cadangan** dan tidak boleh dibeli sehingga diterbitkan.


Pelan terkini: [ROADMAP.md](ROADMAP.md) · Status: [PROJECT_STATUS.md](PROJECT_STATUS.md) · Persediaan: [FIREBASE_SETUP.md](FIREBASE_SETUP.md)
