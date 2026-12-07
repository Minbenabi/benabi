# Character Bible

Satu-satunya sumber kebenaran (single source of truth) bagi semua watak. Disimpan dalam Firestore `comicCharacters/{characterId}`; nilai kanon dalam kod di `src/lib/comics/canon.ts`.

## Medan setiap watak
- **Asas:** characterId, name, nickname, canonicalAge, gender, relationship, role/roleMs, fictionalBiography
- **Fizikal** (`physical.*`): faceShape, eyeShape, skinTone, facialCharacteristics, bodyProportions, heightReference, distinguishingFeatures
- **Personaliti** (`personality.*`): traits, strengths, weaknesses, interests, hobbies, emotionalResponses, speechStyle, goals, developmentArc
- **Identiti visual:** signature attire (Baba: `signatureRules`), outfit melalui `approvedBabaOutfits` / `characterOutfits`, ekspresi `characterExpressions`
- **AI:** masterPrompt, negativePrompt, approvedReferenceIds, dialogueBand
- **Tadbir urus:** approvalStatus, visualApprovalStatus, version, `governance.{imagePermission, commercialUsePermission, aiProcessingConsent, publicationPermission, privacy}`

## Peraturan
1. Medan fizikal & personaliti **sengaja dibiarkan kosong** dalam seed — diisi oleh pengasas berdasarkan rujukan yang diluluskan. Jangan reka.
2. `canonicalAge`, `approvalStatus`, `visualApprovalStatus`, `governance`, `approvedReferenceIds`, `signatureRules` — **pengasas sahaja** (dikuatkuasa Firestore rules).
3. Setiap simpanan mencipta rekod `characterVersions` (snapshot penuh) dan menaikkan `version`.
4. Kelulusan visual memerlukan sekurang-kurangnya satu rujukan diluluskan; direkod dalam `characterApprovals` (tidak boleh diubah/dipadam).
5. Watak tambahan hanya masuk Bible melalui [aliran kelulusan](COMIC_PRODUCTION_WORKFLOW.md#watak-tambahan).

## Helaian rujukan (views)
front, side, back, three_quarter, full_body, face_closeup, expression (neutral/happy/sad/worried/surprised/thinking/laughing), outfit, turnaround, family_lineup, identity. Baba tambahan: songkok hitam, batik premium (pelbagai corak, formal & kasual premium).
