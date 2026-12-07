# Skema Pangkalan Data (Cloud Firestore)

Firestore untuk metadata sahaja — imej, PDF dan video di Cloud Storage. Gunakan `serverTimestamp()`, batch/transaction untuk perubahan berbilang dokumen, dan pagination (`limit` + `startAfter`) apabila koleksi membesar.

## Teras laman (Fasa 1 BENABI.my)
`siteContent`, `profile`, `research`, `articles`, `books/{id}/editorialLog`, `turathSeries/{id}/episodes` (legasi, akan digabung ke `comicSeries/comicEpisodes`), `courses/{id}/lessons`, `products`, `orders`, `users/{uid}/{entitlements,bookmarks,highlights,notes,progress}`, `newsletterSubscribers`, `inquiries`.

## Fasa 2 — CMS (jenis dalam `src/lib/cms/model.ts`)
| Koleksi | Baca | Tulis | Nota |
|---|---|---|---|
| `profile/founder` | awam | founder/superAdmin/admin | `FounderProfile`; pautan mesti https |
| `research/{id}` | awam jika `visibility=public`; editor | editor+ | status: proposed/ongoing/completed/submitted/accepted/published; DOI hanya accepted/published |
| `articles/{id}` | awam jika `published`; editor | editor+ | slug `a-z0-9-`; body teks biasa (`## `, `> `) |
| `inquiries/{id}` | admin+ | pelayan sahaja (create); admin ubah `status/adminNote` sahaja | |
| `rateLimits/{hash}` | — | pelayan sahaja | `expireAt` untuk polisi TTL |
| `users/{uid}` | pemilik/admin | pemilik: `displayName,email,locale,newsletter,createdAt,updatedAt` sahaja | |

## BENABI QURAN (jenis dalam `src/lib/quran/types.ts`)
| Koleksi | Baca | Tulis | Nota |
|---|---|---|---|
| `quranRecordings/{id}` | awam jika `published`; staf Quran | `quranEditor` cipta (recording/uploaded); pergerakan status mengikut peranan (QURAN_RECORDING_WORKFLOW.md) | title, kind (surah/juz/passage), juz?, status, **segments[]** {surah, from, to, startSec, endSec} (1–300), durationSec, reviewPath, masterPath, streamingPath/streamingUrl (hanya bila published), format, sizeBytes, version, history[], analysis, downloadAllowed, featured, recordedOn, notes, publishedAt |
| `quranRecordings/{id}/reviews/{rid}` | staf Quran | staf (by == uid); tajwid hanya `tajwidReviewer`; append-only | stage audio/tajwid, decision approve/changes, note, from, to, at |
| `quranSettings/site` | awam | penerbit | downloadsEnabled |

Metadata surah/juzuk ialah modul statik yang disahkan (bukan Firestore). Data pendengar (sejarah, kegemaran, kedudukan) disimpan di localStorage peranti.

## BENABI Comic Universe
| Kumpulan | Koleksi | Medan utama |
|---|---|---|
| Watak | `comicCharacters/{characterId}` | lihat CHARACTER_BIBLE.md |
| | `characterVersions` | characterId, version, snapshot, by, createdAt (append-only) |
| | `characterApprovals` | characterId/proposalId, decision, note, referenceIds, by, at (immutable) |
| | `characterProposals` | name, age, gender, storyRole, relationship, personality, appearance, attire, reason, episodes, episodeId, status, history[], founderNote, replacedWith |
| | `characterReferences` | characterId, path (Storage), view, uploadedBy, consent{} |
| | `characterExpressions`, `characterOutfits`, `characterRelationships`, `familyTimelines` | |
| Batik | `batikDesigns` | name, motif, primaryColour, secondaryColour, accent, fabricTexture, referencePath, licenceStatus, approvalStatus |
| | `approvedBabaOutfits/baba-{batikId}` | headwear='black_songkok', garment='premium_malaysian_batik', cut, batikDesignId, motif, colours, approvalStatus |
| | `batikPatterns`, `batikPalettes`, `sceneOutfitAssignments` | |
| Lokasi | `comicLocations`, `locationReferences`, `locationVersions` | name, description, palette, lighting, cameraAngles, details, status, fictional |
| Turath | `turathBooks`, `turathChapters`, `turathPassages`, `turathTranslations`, `sourceReferences`, `sourceCopyrightRecords`, `scholarlyReviews` | verificationStatus (`verified` hanya oleh Academic Reviewer) |
| | `turathAdaptations` | kitab, author, edition, chapter, pages, sourceStatus, copyrightStatus, steps[24], log[] |
| Produksi | `comicSeries/{slug}` | title, focus, order, status |
| | `comicEpisodes` | title, seriesId, ageBand, stage, gates{sourcesVerified, jawiApproved, scholarlyApproved, editorialApproved, founderApproved}, history[] |
| | `comicScripts`, `comicScenes`, `comicStoryboards`, `comicPages`, `comicPanels`, `comicIllustrations`, `comicDialogueLayers`, `comicNarrationLayers`, `comicTextLayers`, `comicStyleGuides`, `comicProductionTasks` | hubungan: script → episode → scene → page → panel → illustration (episodeId, sceneId, pageId pada setiap dokumen) |
| Penerbitan | `comicEditions`, `comicProducts`, `publicationApprovals`, `editorialReviews`, `jawiReviews`, `publicationVersions`, `exportJobs` | |
| AI | `aiGenerationJobs`, `aiPromptTemplates`, `aiGenerationReferences`, `aiUsageLogs`, `aiProviderSettings`, `comicBudgets` | |
| Audit | `auditLogs` | ditulis pelayan sahaja |

## Panel (`comicPanels`) — bentuk `PanelRecord`
panelId, episodeId, sceneId, characters[], babaOutfitId, location, camera, expression{charId}, posture{charId}, lighting, timeOfDay, composition, aspectRatio, status, dialogue[`DialogueLine`]. Lihat `src/lib/comics/consistency.ts`.
