# Avatar Benabi & Sembang AI

Arahan pengasas (2026-12-07): *"avatar Benabi je, meraikan para pelawat yang datang ke site"* dan pop-up untuk pengunjung bertanya soalan. Enjin dipilih: **AI (Claude API)**.

## Watak
- **Benabi** ialah sebuah **pelita** yang mesra: lambang cahaya ilmu. Fail: `src/components/benabi/mascot.tsx`.
- Watak asli dan **bukan manusia**. Ia bukan wajah pengasas, bukan ahli keluarga, dan tidak menggambarkan Nabi atau mana-mana insan sebenar. Nama "Benabi" bersama watak manusia boleh disalah faham, jadi pelita dipilih dengan sengaja.
- Dilukis sebagai SVG dengan kod tangan, tanpa imej janaan AI. Animasinya: api berkelip, tangan melambai, mata berkelip dan mengikut kursor. Semua animasi dimatikan jika pengguna memilih `prefers-reduced-motion`.
- **Status: draf, perlu kelulusan pengasas** sebelum digunakan di luar laman (cetakan, komik, barangan).

## Pop-up sambutan
- Muncul 1.4 saat selepas halaman dibuka, sekali bagi setiap sesi (`sessionStorage`).
- Tersembunyi sendiri selepas 16 saat dan boleh ditutup.
- Butang avatar terapung berada di bucu bawah, di sebelah *end* (kanan dalam LTR, kiri dalam RTL). Ia naik sedikit apabila pemain al-Quran mini sedang dipaparkan.
- Fail: `src/components/benabi/chat-widget.tsx`, dipasang dalam `src/app/layout.tsx`.

## Sembang AI
- Laluan: `POST /api/chat` (`src/app/api/chat/route.ts`). Jawapan distrim sebagai teks.
- Model: `claude-opus-5-5`, effort `low`, `max_tokens` 4000. Fallback pelayan `fallbacks: "default"` (beta `server-side-fallback-2026-07-01`) digunakan jika pengelas keselamatan menolak sesuatu permintaan.
- Prompt sistem: `src/lib/benabi/prompt.ts`.
  - Fakta hanya diambil daripada `src/lib/site.ts`.
  - Benabi bukan pengasas dan tidak bercakap bagi pihaknya.
  - Tiada fatwa.
  - **Tiada petikan, parafrasa atau terjemahan ayat al-Quran atau hadis**, dan tiada nombor ayat.
  - Tidak mencipta tarikh, harga atau kelayakan.
  - Tidak meminta data peribadi.
  - Talian bantuan disediakan jika pengguna dalam kesusahan: Talian Kasih 15999, Befrienders KL 03-7627 2929, kecemasan 999. **Nombor ini perlu disahkan semula oleh pengasas sebelum sembang diaktifkan.**
  - Jawapan diberi dalam bahasa yang dipilih pengunjung.
- Had penggunaan: 15 soalan bagi setiap IP setiap 10 minit, dan 500 sehari bagi setiap pelayan. Had ini ditetapkan dalam ingatan pelayan (`src/lib/benabi/rate-limit.ts`). Ia **bukan** had kos sebenar.
- Penafian di bawah kotak sembang: jawapan dijana AI dan mungkin tidak tepat, rujuk guru untuk hukum agama, dan jangan kongsi maklumat peribadi.
- Notis Privasi sudah dikemas kini (bahagian "Pendedahan kepada pihak ketiga").
- Perbualan **tidak disimpan** oleh BENABI. Server hanya mengalirkan jawapan.

## ⚠️ Perkhidmatan berbayar: belum diaktifkan
Sembang **dimatikan secara lalai**. Selagi `BENABI_CHAT_ENABLED` bukan `"true"`, laluan memulangkan 503 dan tiada panggilan dibuat ke Claude API. Pengunjung akan melihat mesej "Sembang belum diaktifkan" berserta pautan ke borang hubungi.

Untuk mengaktifkan, langkah ini perlu dilakukan sendiri oleh pengasas:
1. Daftar akaun di Claude Console (platform.claude.com) dan sediakan billing.
2. **Tetapkan had perbelanjaan (spend limit)** dalam Console. Inilah had kos sebenar.
3. Cipta kunci API dan simpan sebagai rahsia `ANTHROPIC_API_KEY` dalam App Hosting (Secret Manager). Kunci ini tidak boleh dimasukkan ke dalam git.
4. Tetapkan `BENABI_CHAT_ENABLED=true`.
5. Uji beberapa soalan dalam setiap bahasa dan semak jawapannya.

Harga: rujuk halaman harga rasmi Anthropic pada tarikh keputusan. Tiada angka harga ditulis di sini.

## Belum diuji
- Penstriman jawapan sebenar daripada Claude API belum diuji kerana sembang belum diaktifkan dan tiada kunci API. Yang sudah diuji: keadaan "belum diaktifkan", antara muka, bahasa dan susun atur.
- Kualiti ejaan Jawi dalam jawapan AI tidak disemak dengan e-Munsyi secara automatik. Penafian AI dipaparkan kepada pengunjung.
