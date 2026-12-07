/**
 * BENABI Comic Universe — canonical constants (single source of truth in code).
 *
 * These values mirror the founder-approved master prompt V3. Anything marked
 * "pending" must be completed and approved by the founder in the Comic Studio;
 * never fill it with invented data (no face, skin tone, height, birth date or
 * real-life personality of family members).
 */

export type CharacterId = "baba" | "mama" | "maryam" | "sofiya" | "syaima";

export interface CoreCharacterSeed {
  characterId: CharacterId;
  name: string;
  nickname: string;
  canonicalAge: number;
  gender: "male" | "female";
  role: string;
  roleMs: string;
  relationship: string;
  isCore: true;
  visualApprovalStatus: "pending_reference_approval";
  /** Base prompt from the master prompt; the founder may refine it in the Character Bible. */
  basePrompt: string;
  signatureHeadwear?: string;
  signatureOutfit?: string;
  allowedOutfitVariation?: string;
  /** Age band used by the dialogue-appropriateness checker. */
  dialogueBand: "adult" | "child_9" | "child_7" | "preschool";
}

export const STYLE_SUFFIX = "premium cinematic Malaysian Islamic graphic novel illustration";

export const BABA_MANDATORY_PROMPT =
  "A distinguished 35-year-old Malaysian Muslim father and educator wearing an elegant premium long-sleeved Malaysian batik shirt with sophisticated Malaysian batik motifs and a traditional black songkok, dignified, warm, wise, approachable, modest, realistic adult proportions, visually consistent facial features based strictly on approved character references, premium cinematic Malaysian Islamic graphic novel illustration.";

export const CORE_CHARACTERS: readonly CoreCharacterSeed[] = [
  {
    characterId: "baba",
    name: "Abdul Muhaimin",
    nickname: "Baba",
    canonicalAge: 35,
    gender: "male",
    role: "Father and main protagonist",
    roleMs: "Bapa, suami, pendidik, penyelidik dan watak utama",
    relationship: "Suami kepada Mama; bapa kepada Maryam, Sofiya dan Syaima",
    isCore: true,
    visualApprovalStatus: "pending_reference_approval",
    basePrompt: BABA_MANDATORY_PROMPT,
    signatureHeadwear: "Black songkok",
    signatureOutfit: "Premium Malaysian batik",
    allowedOutfitVariation: "Batik colours and patterns",
    dialogueBand: "adult",
  },
  {
    characterId: "mama",
    name: "Tasnim",
    nickname: "Mama",
    canonicalAge: 31,
    gender: "female",
    role: "Mother",
    roleMs: "Ibu, isteri dan pembimbing keluarga",
    relationship: "Isteri kepada Baba; ibu kepada Maryam, Sofiya dan Syaima",
    isCore: true,
    visualApprovalStatus: "pending_reference_approval",
    basePrompt:
      "A 31-year-old Malaysian Muslim mother wearing an elegant modest Muslimah outfit and hijab, warm, caring and confident expression, realistic adult proportions, consistent facial features based on approved character references, premium cinematic Malaysian Islamic graphic novel illustration.",
    dialogueBand: "adult",
  },
  {
    characterId: "maryam",
    name: "Maryam",
    nickname: "Maryam",
    canonicalAge: 9,
    gender: "female",
    role: "Eldest daughter",
    roleMs: "Anak sulung",
    relationship: "Anak sulung Baba dan Mama",
    isCore: true,
    visualApprovalStatus: "pending_reference_approval",
    basePrompt:
      "A 9-year-old Malaysian Muslim girl, the eldest daughter in the BENABI family, age-appropriate child proportions, modest age-appropriate clothing, natural curious expression, consistent facial features based on approved character references, premium cinematic Malaysian Islamic graphic novel illustration.",
    dialogueBand: "child_9",
  },
  {
    characterId: "sofiya",
    name: "Sofiya",
    nickname: "Sofiya",
    canonicalAge: 7,
    gender: "female",
    role: "Middle daughter",
    roleMs: "Anak kedua",
    relationship: "Anak kedua Baba dan Mama",
    isCore: true,
    visualApprovalStatus: "pending_reference_approval",
    basePrompt:
      "A 7-year-old Malaysian Muslim girl, the middle daughter in the BENABI family, cheerful and expressive, age-appropriate child proportions, modest age-appropriate clothing, visually younger than the eldest sister and older than the youngest sister, consistent facial features based on approved character references, premium cinematic Malaysian Islamic graphic novel illustration.",
    dialogueBand: "child_7",
  },
  {
    characterId: "syaima",
    name: "Syaima",
    nickname: "Syaima",
    canonicalAge: 4,
    gender: "female",
    role: "Youngest daughter",
    roleMs: "Anak bongsu",
    relationship: "Anak bongsu Baba dan Mama",
    isCore: true,
    visualApprovalStatus: "pending_reference_approval",
    basePrompt:
      "A 4-year-old Malaysian Muslim preschool girl, the youngest daughter in the BENABI family, small age-appropriate preschool proportions, cheerful and naturally expressive, modest age-appropriate clothing, consistent facial features based on approved character references, premium cinematic Malaysian Islamic graphic novel illustration.",
    dialogueBand: "preschool",
  },
] as const;

export const CORE_IDS = CORE_CHARACTERS.map((c) => c.characterId) as CharacterId[];
export const coreById = (id: string) => CORE_CHARACTERS.find((c) => c.characterId === id);

/** Baba signature identity — enforced by the consistency engine AND Firestore rules. */
export const BABA_IDENTITY = {
  headwear: "black_songkok",
  garment: "premium_malaysian_batik",
  defaultCut: "long_sleeve",
  prohibitedHeadwear: ["white kopiah", "kopiah", "serban", "turban", "hat", "cap", "beanie"],
  prohibitedOutfits: ["t-shirt", "tshirt", "hoodie", "streetwear", "singlet", "suit", "jubah", "robe", "western casual"],
  variableAttributes: ["pattern", "motif", "primaryColour", "secondaryColour", "fabricTexture"],
} as const;

export const BATIK_MOTIFS = [
  "Batik floral Malaysia",
  "Pucuk rebung",
  "Awan larat",
  "Geometri kontemporari",
  "Flora tropika",
  "Batik abstrak premium",
  "Inspirasi tradisi Terengganu",
  "Inspirasi tradisi Kelantan",
  "Batik eksklusif moden",
] as const;

export const BATIK_COLOURS = [
  "Midnight Navy",
  "Royal Blue",
  "Emerald Green",
  "Forest Green",
  "Burgundy",
  "Maroon",
  "Deep Purple",
  "Dark Teal",
  "Chocolate Brown",
  "Charcoal",
] as const;

export const BATIK_ACCENTS = ["Champagne Gold", "Muted Silver", "Tiada"] as const;

export const READER_AGE_BANDS = ["4–6", "7–9", "10–12", "13–17", "Dewasa", "Seisi keluarga"] as const;

export const SERIES_PROPOSALS = [
  { slug: "jom-mengaji-kitab-dengan-baba", title: "Jom Mengaji Kitab dengan Baba", focus: "Adaptasi kitab turath kepada penceritaan kehidupan keluarga." },
  { slug: "baba-dan-anak-anak", title: "Baba & Anak-Anak", focus: "Kehidupan keluarga Muslim dan pembentukan akhlak." },
  { slug: "tanya-baba", title: "Tanya Baba", focus: "Persoalan agama, kehidupan dan dunia moden." },
  { slug: "mama-berpesan", title: "Mama Berpesan", focus: "Kasih sayang, kekeluargaan, akhlak dan tanggungjawab." },
  { slug: "misi-generasi-rabbani", title: "Misi Generasi Rabbani", focus: "Pengembaraan, cabaran dan pembangunan jati diri." },
  { slug: "baba-ai-dunia-digital", title: "Baba, AI & Dunia Digital", focus: "Etika AI, keselamatan digital dan adab media sosial." },
  { slug: "baba-bercerita", title: "Baba Bercerita", focus: "Kisah ulama, sejarah Islam dan hikmah turath." },
  { slug: "jawi-bersama-benabi", title: "Jawi Bersama BENABI", focus: "Pembelajaran dan pemartabatan tulisan Jawi." },
  { slug: "dunia-maryam", title: "Dunia Maryam", focus: "Pembelajaran, tanggungjawab dan kehidupan anak sulung." },
  { slug: "misi-sofiya", title: "Misi Sofiya", focus: "Pembelajaran melalui kreativiti dan pengembaraan." },
  { slug: "soalan-syaima", title: "Soalan Syaima", focus: "Soalan mudah kanak-kanak yang membawa pengajaran bermakna." },
] as const;

/** Proposed contemporary adaptation titles — NOT original chapter titles of Ayyuhal Walad. */
export const AYYUHAL_WALAD_EPISODE_PROPOSALS = [
  "Ilmu Tanpa Amal",
  "Masa Muda yang Berharga",
  "Ikhlas dalam Menuntut Ilmu",
  "Baba, Boleh Guna AI Tak?",
  "Betul Ke AI Cakap Macam Tu?",
  "Telefon atau al-Quran?",
  "Rahsia Hati Maryam",
  "Misi Kesabaran Sofiya",
  "Soalan Syaima",
  "Amanah dalam Menuntut Ilmu",
  "Menjaga Hati dalam Dunia Digital",
  "Sahabat yang Baik",
  "Disiplin Mengurus Masa",
  "Adab Berbeza Pendapat",
  "Membina Generasi Rabbani",
] as const;

export const LOCATION_PROPOSALS = [
  "Rumah keluarga BENABI",
  "Ruang tamu",
  "Ruang makan",
  "Dapur",
  "Bilik belajar",
  "Perpustakaan keluarga",
  "Sekolah",
  "Masjid",
  "Surau",
  "Universiti",
  "Taman rekreasi",
  "Kedai buku",
  "Pusat komuniti",
  "Kampung",
  "Persekitaran bandar Malaysia",
  "Dunia digital",
  "Dunia simulasi Meta Didik",
] as const;

export const TURATH_SOURCE_PROPOSALS = [
  { title: "Ayyuhal Walad", author: "Imam al-Ghazali" },
  { title: "Bidayatul Hidayah", author: "Imam al-Ghazali" },
  { title: "Ihya' Ulum al-Din (bab terpilih)", author: "Imam al-Ghazali" },
  { title: "Riyad al-Salihin", author: "Imam al-Nawawi" },
  { title: "Al-Adab al-Mufrad", author: "Imam al-Bukhari" },
  { title: "Mukhtasar Minhaj al-Qasidin", author: "Ibn Qudamah al-Maqdisi" },
  { title: "Ta'lim al-Muta'allim", author: "Burhan al-Din al-Zarnuji" },
] as const;
