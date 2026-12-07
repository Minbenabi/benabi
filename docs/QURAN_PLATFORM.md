# BENABI QURAN — Gambaran Platform

Rakaman bacaan al-Quran 30 juzuk oleh **Abdul Muhaimin bin Abirerah**, diterbitkan secara berperingkat selepas semakan audio dan tajwid.

## Prinsip tidak boleh dilanggar
1. Rakaman asli pengasas sahaja. **Tiada** suara sintetik, klon suara, TTS, atau bacaan qari lain yang dinisbahkan kepada pengasas.
2. Tiada surah yang belum dirakam dipaparkan sebagai boleh dimainkan. Tiada statistik pendengaran palsu.
3. Kemajuan dikira daripada rakaman yang benar-benar **diterbitkan**. “30 juzuk lengkap” hanya dipaparkan apabila `coverage().allComplete`.
4. Metadata al-Quran daripada sumber yang disahkan; tiada AI untuk teks/terjemahan al-Quran; sempadan ayat tidak dianggar daripada tempoh fail.
5. Tiada autoplay. Tiada muzik/bunyi tambahan. Tiada iklan/pop-up/promosi dalam pengalaman al-Quran.
6. Tiada dakwaan pentauliahan Qari atau pengiktirafan antarabangsa.

## Laluan awam
| Laluan | Kandungan |
|---|---|
| `/quran` | Kemajuan sebenar, sambung mendengar, rakaman tersedia, indeks Surah/Juzuk dengan carian & tapisan (Makkiyyah/Madaniyyah/ada rakaman) |
| `/quran/surah/[1–114]` | Nama Arab/Rumi/Melayu/Inggeris, bilangan ayat, Makkiyyah/Madaniyyah, juzuk, rakaman atau “Belum dirakam” (noindex jika tiada audio) |
| `/quran/juz/[1–30]` | Julat surah:ayat, rakaman yang bertindih dengan juzuk |
| `/quran/reciter` | Latar belakang yang disahkan (hafazan, pengajian al-Quran, imam) + prinsip rakaman |
| `/quran/listen` | Senarai main semua rakaman, sejarah & kegemaran peranti |
| `/quran/downloads` | Hanya jika `quranSettings/site.downloadsEnabled` **dan** rakaman `downloadAllowed`; jika tidak, tiada pautan muat turun langsung |

SEO: tajuk/penerangan/kanonik setiap halaman, `sitemap.xml` (114 surah + 30 juzuk), JSON-LD `BreadcrumbList` + `AudioObject` (hanya untuk rakaman yang wujud) + `Person`.

## Pemain berterusan (`src/components/quran/player.tsx`)
Dalam root layout → main balik berterusan semasa navigasi. Mini + skrin penuh + mod fokus; main/jeda, sebelum/seterusnya, cari (seek), −10/+10s, masa, kelantangan/bisu, ulang trek/senarai, auto-seterusnya, kelajuan 0.75–1.5×, senarai main, pemasa tidur (15/30/45/60/tersuai/hujung trek), kegemaran, sejarah, **sambung semula** (dipulihkan dalam keadaan jeda), **Media Session API**, ulangan hafazan (segmen × N dengan jeda).
Ulangan **ayat demi ayat belum ditawarkan** — perlukan cap masa setiap ayat yang disahkan (lihat QURAN_RECORDING_WORKFLOW.md).

Akses percuma tanpa pendaftaran. Data pendengaran disimpan dalam `localStorage` (`benabi.quran.v1`) pada peranti sahaja; penyegerakan akaun belum dibina.
Main balik latar belakang / skrin kunci bergantung kepada pelayar dan OS — tidak dijanjikan.

## Admin
`/admin/quran-studio` — lihat QURAN_RECORDING_WORKFLOW.md. Peranan: `quranEditor`, `tajwidReviewer`; penerbit = founder/superAdmin/admin.
```powershell
npm run role -- editor@contoh.my quranEditor
```

## Belum dibina (dijadualkan)
Mushaf digital (perlu teks & terjemahan berlesen), ulangan ayat dengan cap masa ayat, penyegerakan bookmark/kemajuan ke akaun, transkod automatik (Cloud Functions + ffmpeg — perlu pelan Blaze & kelulusan), PWA/luar talian.
