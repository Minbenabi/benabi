/**
 * BENABI — site content seed.
 *
 * Everything here is the *fallback* content used until the Admin CMS
 * (Firestore `siteContent`, `profile`, …) is populated. Only facts supplied
 * by the founder are included. Do NOT add qualifications, titles, awards,
 * DOIs or publications that have not been verified.
 */

export const brand = {
  name: "BENABI",
  domain: "benabi.my",
  copyrightYear: 2026,
  tagline: "Membina Generasi Rabbani dalam Era Digital",
  taglineIntl: "Rooted in Revelation. Ready for the Future.",
  philosophy: [
    "Quran & Sunnah",
    "Youth Character Development",
    "Artificial Intelligence",
    "Digital Transformation",
  ],
} as const;

/**
 * The founder is presented as founder only (instruction 2026-12-07): BENABI is an
 * institution meant to continue beyond one person — the site leads with BENABI, and
 * the founder appears in a dedicated "Pengasas" section and on /portfolio.
 */
export const founder = {
  name: "Abdul Muhaimin bin Abirerah",
  // Photo must be the founder's real photo, uploaded via Admin CMS → Storage.
  // Leave null until supplied; the UI shows a neutral monogram frame.
  photoUrl: null as string | null,
  positioning:
    "Educator, Researcher and Digital Education Innovator focusing on Quran and Sunnah-Based Youth Character Development in the Age of Artificial Intelligence and Digital Transformation.",
  focusMs:
    "Pembangunan Sahsiah Remaja Berteraskan al-Quran dan al-Sunnah dalam Persekitaran Kecerdasan Buatan dan Dunia Digital.",
  professional: [
    "Pegawai Perkhidmatan Pendidikan, Kementerian Pendidikan Malaysia",
    "Guru Pendidikan Islam dan Tasawwur Islam",
    "Ketua Panitia Tasawwur Islam, SMK Desa Tun Hussein Onn, Kuala Lumpur",
    "Imam Ratib Masjid Abu Ubaidah al-Jarrah (sejak 2016)",
    "Da'ie Komuniti YADIM",
    "Pengerusi Koperasi Masjid Abu Ubaidah al-Jarrah Berhad",
    "Anggota Askar Wataniah, Rejimen 515",
    "Pembangun inovasi teknologi pendidikan",
  ],
  academic: [
    { title: "Doctor of Philosophy", inst: "Universiti Teknologi Malaysia", status: "Sedang mengikuti pengajian" },
    { title: "Master of Education", inst: "Universiti Teknologi Malaysia" },
    { title: "Diploma Pendidikan Pasca Siswazah", inst: "" },
    { title: "Bachelor of Quran and Sunnah Studies", inst: "International Islamic University Malaysia", note: "Minor in Fiqh and Usul Fiqh" },
    { title: "Arabic Language Studies", inst: "Universiti Al-Iman, Sana'a, Yemen" },
    { title: "Sijil Hafazan al-Quran", inst: "Maahad Tahfiz Wal Tarbiyyah" },
  ],
  awards: ["Best Postgraduate Student Award"],
  research: {
    master: {
      status: "Completed" as const,
      title:
        "Penggunaan Pendekatan Teknologi Digital dan Hubungannya Terhadap Amalan Pengajaran Guru Pendidikan Islam SMK di Lembah Klang",
    },
    phd: {
      status: "Proposed" as const,
      title:
        "Pembangunan Model Tarbiah Remaja Muslim Berasaskan al-Quran dan al-Sunnah bagi Pembentukan Sahsiah dalam Persekitaran Digital Berteraskan Kecerdasan Buatan",
    },
  },
  // Only fill these once the founder actually owns the profile.
  // Empty values are hidden automatically in the footer and portfolio.
  links: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
    linkedin: "",
    orcid: "",
    researchgate: "",
    scholar: "",
  },
  cvUrl: null as string | null,
};

// Primary / secondary / utility navigation per the design directive (2026-12-07).
// `k` = i18n key (src/lib/i18n/dict.ts); `label` stays as the Rumi fallback for non-translated pages.
export const mainNav = [
  { href: "/", label: "Utama", k: "nav.home" },
  { href: "/portfolio", label: "Pengasas", k: "nav.founder" },
  { href: "/quran", label: "Al-Quran", k: "nav.quran" },
  { href: "/research", label: "Penyelidikan", k: "nav.research" },
  { href: "/publishing", label: "Penerbitan", k: "nav.publishing" },
  { href: "/academy", label: "Akademi", k: "nav.academy" },
  { href: "/collaborate", label: "Kerjasama", k: "nav.collaborate" },
] as const;

export const secondaryNav = [
  { href: "/turath", label: "Komik Turath", k: "nav.turath" },
  { href: "/jawi", label: "Buku Jawi", k: "nav.jawi" },
  { href: "/innovations", label: "Inovasi", k: "nav.innovations" },
  { href: "/insights", label: "Artikel", k: "nav.insights" },
  { href: "/store", label: "Kedai", k: "nav.store" },
  { href: "/contact", label: "Hubungi", k: "nav.contact" },
] as const;

/** Still-live pages that are no longer in the header (footer only). */
export const moreNav = [
  { href: "/resources", label: "Sumber Pendidikan", k: "nav.resources" },
  { href: "/speaking", label: "Ceramah dan Seminar", k: "nav.speaking" },
  { href: "/academic-profile", label: "Academic Profile (EN)" },
] as const;

export const legalNav = [
  { href: "/privacy", label: "Privasi", k: "legal.privacy" },
  { href: "/terms", label: "Terma", k: "legal.terms" },
  { href: "/refund-policy", label: "Polisi Bayaran Balik", k: "legal.refund" },
  { href: "/copyright", label: "Hak Cipta", k: "legal.copyright" },
  { href: "/digital-licence", label: "Lesen Digital", k: "legal.licence" },
] as const;

export const pillars = [
  {
    no: "01",
    title: "Al-Quran dan al-Sunnah",
    en: "Revelation as Foundation",
    body: "Wahyu sebagai sumber utama kerangka tarbiah, nilai dan pembentukan jati diri.",
  },
  {
    no: "02",
    title: "Pembangunan Sahsiah Remaja",
    en: "Youth Character Development",
    body: "Membina akhlak, disiplin dan kepimpinan remaja Muslim secara holistik.",
  },
  {
    no: "03",
    title: "Etika Kecerdasan Buatan",
    en: "AI Ethics",
    body: "Membimbing penggunaan AI yang beradab, bertanggungjawab dan berteraskan maqasid.",
  },
  {
    no: "04",
    title: "Kesejahteraan Digital",
    en: "Digital Wellbeing",
    body: "Mengurus skrin, media sosial dan ketagihan digital dengan pendekatan tazkiyah.",
  },
  {
    no: "05",
    title: "Inovasi Pendidikan Islam",
    en: "Islamic Education Innovation",
    body: "Pedagogi digital dan teknologi pendidikan untuk guru dan institusi Islam.",
  },
] as const;

export const innovations = [
  { name: "Meta Didik", url: "https://metadidik.com", body: "Platform pembelajaran digital untuk guru dan murid." },
  { name: "SistemGuru.My", url: "https://sistemguru.my", body: "Sistem pengurusan kerja guru dalam satu tempat." },
  { name: "EZDTHO", url: "", body: "Inovasi teknologi pendidikan." },
  { name: "KOMAU.my", url: "https://komau.my", body: "Inovasi digital komuniti." },
] as const;

/** Suggested titles only — never shown as purchasable products. */
export const proposedBooks = [
  "Remaja Rabbani dalam Era AI",
  "Mendidik Anak dalam Dunia Digital",
  "Adab Digital Berteraskan al-Quran dan al-Sunnah",
  "Tarbiah Remaja di Zaman Kecerdasan Buatan",
  "Membina Jati Diri Muslim",
  "Fiqh Kehidupan Digital",
] as const;

export const turathEpisodes = [
  "Ilmu Tanpa Amal",
  "Masa Muda yang Berharga",
  "Ikhlas dalam Menuntut Ilmu",
  "Adab Menggunakan AI",
  "Menjaga Hati dalam Dunia Viral",
  "Sahabat dalam Dunia Digital",
] as const;

export const audiences = [
  { title: "Universiti", body: "Pelantikan akademik, pensyarah pelawat dan syarahan jemputan." },
  { title: "Penyelidik", body: "Kolaborasi penyelidikan, penerbitan bersama dan geran." },
  { title: "Institusi Pendidikan", body: "Latihan guru, modul sahsiah dan perundingan kurikulum." },
  { title: "Agensi Kerajaan", body: "Dasar kesejahteraan digital belia dan pendidikan Islam." },
  { title: "Penaja", body: "Penajaan penerbitan Jawi dan siri Komik Turath." },
  { title: "Sekolah", body: "Program sahsiah remaja, ceramah dan bengkel adab digital." },
] as const;

// ── Store: two channels (founder decision 2026-12-07) ────────────────────────
// Direct sales on BENABI.my (Kedai Digital, being built) AND the BENABI shop on Shopee.
// NEXT_PUBLIC_SHOPEE_SHOP_URL = the shop's real public link (e.g. https://shopee.com.my/<username>).
// Add a product only after it is published AND listed on Shopee: never a placeholder or a proposed title.
export type ShopProduct = {
  title: string;
  kind: "book" | "digital";
  /** Public Shopee product link. */
  url: string;
  /** Optional cover image in /public, e.g. "/store/judul.jpg". */
  image?: string;
};

export const shop = {
  // Verified 2026-12-07 in the founder's own browser: public shop "Benabi" (Seller Centre user minbenabi).
  shopeeUrl: process.env.NEXT_PUBLIC_SHOPEE_SHOP_URL || "https://shopee.com.my/minbenabi",
  // Listed and in stock on Shopee as of 2026-12-07 (shop id 219439878). Sold-out items are left out on purpose;
  // add them back when restocked. Off-topic items (food) are not shown on BENABI.my.
  products: [
    {
      title: "Pengkaedahan & Teknik Merungkai Huruf Jawi (Nota & Latihan)",
      kind: "book",
      url: "https://shopee.com.my/product/219439878/6458198270",
    },
  ] as ShopProduct[],
};
