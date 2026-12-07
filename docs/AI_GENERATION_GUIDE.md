# Panduan Penjanaan AI

## Prinsip
- **Tiada API berbayar disambungkan.** Penyedia AI bersifat modular (`aiProviderSettings`); kredensial di Google Cloud Secret Manager sahaja (rules menolak medan `apiKey/secret/token/key`).
- Tanpa API imej: **eksport prompt + muat naik imej manual**. Claude Code tidak menjana ilustrasi.
- Gambar keluarga **tidak dihantar** kepada penyedia pihak ketiga tanpa `aiProcessingConsent = granted`.

## Prompt ilustrasi — `buildIllustrationPrompt()`
Mengandungi: ID watak, rujukan diluluskan, umur kanon, master prompt, pakaian semasa (Baba: batik babak + songkok hitam), ekspresi, postur, lokasi, kamera, komposisi, pencahayaan, waktu, gaya, arahan kesinambungan, aspect ratio, dan **"NO text, NO speech bubbles"**. Negative prompt asas + negative prompt Baba (kopiah, serban, topi, T-shirt, hoodie, sut, jubah…).

## Kawalan kos
- `aiGenerationJobs` dicipta dengan status `awaiting_approval`; hanya pengasas boleh `approved/rejected` (rules).
- `aiUsageLogs` ditulis pelayan sahaja. `comicBudgets` (pengasas) untuk bajet episod/projek.
- Rancangan Fasa 5: giliran penjanaan, had cubaan semula, pencegahan duplikasi (hash prompt + rujukan), rekod kos anggaran vs sebenar.
- Guna semula ilustrasi untuk Rumi & Jawi.
