# Aliran Produksi Komik

## 18 peringkat episod (`comicEpisodes.stage`)
1 Idea → 2 Source Research → 3 Source Verification → 4 Script Draft → 5 Script Review → 6 Character Selection → 7 Additional Character Approval → 8 Storyboard → 9 Illustration Generation → 10 Visual Review → 11 Rumi Layout → 12 Jawi Layout → 13 Jawi Review → 14 Scholarly Review → 15 Final Editorial Review → 16 Founder Approval → 17 Ready to Publish → 18 Published

- Maju **satu peringkat sahaja** pada satu masa; setiap peringkat mempunyai peranan yang dibenarkan (`EPISODE_STAGES[].roles`).
- Hantar balik ke mana-mana peringkat terdahulu: Comic Director / Comic Editor.
- **Gate** (`gates.*`) — setiap satu hanya boleh ditetapkan oleh peranannya dan mencipta rekod semakan kekal:

| Gate | Peranan | Rekod audit |
|---|---|---|
| sourcesVerified | Academic Reviewer / Turath Researcher | sejarah episod |
| jawiApproved | Jawi Editor | `jawiReviews` |
| scholarlyApproved | Academic Reviewer | `scholarlyReviews` |
| editorialApproved | Comic Editor | `editorialReviews` |
| founderApproved | Pengasas | `publicationApprovals` |

- `published` memerlukan founderApproved + jawiApproved + scholarlyApproved — **dikuatkuasa oleh Firestore rules**, bukan sekadar UI.
- Peringkat 7 tersekat jika ada cadangan watak berkaitan episod belum diputuskan; peringkat 10+ tersekat jika ada panel belum `approved`.

## Watak tambahan
Proposed → Founder Review → Character Design → Founder Approval → Character Library. Pilihan pengasas: Approve · Edit (hantar balik) · Reject · Replace with existing character. Kelulusan akhir mencipta watak dalam Character Bible (bukan teras). Watak latar generik tanpa nama boleh digunakan mengikut polisi editorial.

## Status panel (Character Consistency Engine)
Pending Generation · Generated · Needs Revision · Age Inconsistency · Character Inconsistency · Outfit Inconsistency · Approved. Engine mencadangkan status daripada isu metadata; **Approved sentiasa keputusan manusia**. Konsistensi visual AI tidak dijamin 100%.
