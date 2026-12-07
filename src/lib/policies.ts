/**
 * Policy drafts for BENABI.my. Describe ONLY what the platform actually does
 * (Firebase Auth/Firestore/Storage in Google Cloud, newsletter, inquiry form,
 * user accounts). Must be reviewed by a lawyer before launch — the UI shows a
 * "Draf" banner. Update `version` on every change.
 */
export type Policy = { title: string; version: string; intro?: string; sections: { h: string; p?: string[]; ul?: string[] }[] };

const V = "draf-2026-12-07";

export const privacy: Policy = {
  title: "Notis Privasi",
  version: V,
  intro:
    "Notis ini menerangkan bagaimana BENABI memproses data peribadi anda, selaras dengan Akta Perlindungan Data Peribadi 2010 (PDPA) dan pindaannya.",
  sections: [
    {
      h: "Data yang kami kumpul",
      ul: [
        "Akaun: nama paparan, alamat e-mel dan pengecam akaun (melalui Firebase Authentication; jika anda log masuk dengan Google, kami menerima nama dan e-mel daripada Google).",
        "Buletin: e-mel, nama (pilihan) dan rekod persetujuan anda.",
        "Borang kerjasama dan hubungan: nama, e-mel, organisasi, jawatan, telefon (pilihan) dan kandungan mesej.",
        "Data bacaan dalam akaun (apabila dibuka): penanda buku, sorotan, nota dan kemajuan pembelajaran.",
        "Data teknikal minimum untuk keselamatan, seperti cincangan (hash) alamat IP bagi had kadar borang. Alamat IP mentah tidak disimpan oleh borang kami.",
      ],
    },
    {
      h: "Tujuan pemprosesan",
      ul: [
        "Menyediakan akaun, kandungan dan perkhidmatan yang anda minta.",
        "Menjawab pertanyaan dan permohonan kerjasama.",
        "Menghantar buletin — hanya dengan persetujuan anda, dan anda boleh berhenti melanggan pada bila-bila masa.",
        "Keselamatan, pencegahan penyalahgunaan dan pematuhan undang-undang.",
      ],
    },
    {
      h: "Pendedahan kepada pihak ketiga",
      p: [
        "Kami tidak menjual data peribadi. Data disimpan menggunakan perkhidmatan Google Firebase / Google Cloud yang bertindak sebagai pemproses data bagi pihak kami. Data mungkin diproses di luar Malaysia oleh penyedia tersebut tertakluk kepada perlindungan kontrak mereka.",
        "Pembayaran terus di BENABI.my (apabila Kedai Digital dibuka) akan diproses oleh gerbang pembayaran berlesen; kami tidak menyimpan nombor kad.",
        "Pembelian melalui Shopee: apabila anda menekan pautan Shopee, anda meninggalkan BENABI.my dan data pesanan, bayaran serta penghantaran anda diproses oleh Shopee mengikut notis privasi Shopee.",
        "Sembang avatar Benabi (apabila diaktifkan): soalan yang anda taip dihantar kepada Anthropic, penyedia model AI Claude, untuk menjana jawapan. BENABI tidak menyimpan perbualan tersebut dalam pangkalan data kami. Jangan kongsi maklumat peribadi dalam sembang.",
      ],
    },
    {
      h: "Keselamatan",
      p: [
        "Akses kepada data dikawal oleh peraturan keselamatan berasaskan peranan, sambungan disulitkan (HTTPS), dan kandungan berbayar hanya dihantar melalui pautan sementara selepas semakan hak milik. Sekiranya berlaku pelanggaran data yang memudaratkan, kami akan memaklumkan pihak berkuasa dan individu terlibat seperti yang dikehendaki undang-undang.",
      ],
    },
    {
      h: "Tempoh penyimpanan",
      p: [
        "Data akaun disimpan selagi akaun aktif. Pertanyaan disimpan selagi diperlukan untuk urusan berkaitan. Rekod had kadar dipadam secara automatik dalam beberapa hari. Rekod transaksi disimpan mengikut tempoh yang dikehendaki undang-undang.",
      ],
    },
    {
      h: "Hak anda",
      ul: [
        "Meminta akses dan salinan data peribadi anda.",
        "Membetulkan data yang tidak tepat.",
        "Menarik balik persetujuan (contohnya buletin) dan meminta pemadaman akaun.",
        "Meminta data anda dalam format yang boleh dipindahkan, setakat yang diperuntukkan undang-undang.",
      ],
      p: ["Hantar permintaan melalui halaman Hubungi. Kami mungkin perlu mengesahkan identiti anda sebelum bertindak."],
    },
    {
      h: "Kanak-kanak",
      p: [
        "Akaun ditujukan kepada pengguna berumur 13 tahun ke atas. Pengguna bawah umur hendaklah menggunakan laman ini dengan pengawasan ibu bapa atau penjaga. Kandungan Komik Turath menggunakan watak fiksyen dan tidak mendedahkan data peribadi keluarga pengasas.",
      ],
    },
    { h: "Kuki", p: ["Laman ini menggunakan storan pelayar yang perlu untuk log masuk dan pilihan tema. Tiada kuki pengiklanan digunakan. Jika analitik ditambah kelak, notis ini akan dikemas kini dan pilihan persetujuan disediakan."] },
  ],
};

export const terms: Policy = {
  title: "Terma Penggunaan",
  version: V,
  sections: [
    { h: "Penerimaan", p: ["Dengan menggunakan BENABI.my, anda bersetuju dengan terma ini dan Notis Privasi. Jika tidak bersetuju, sila jangan gunakan laman ini."] },
    { h: "Akaun", ul: ["Anda bertanggungjawab menjaga kerahsiaan kata laluan anda.", "Maklumat yang diberikan hendaklah tepat.", "Kami boleh menggantung akaun yang digunakan untuk penyalahgunaan, penipuan atau pelanggaran hak cipta."] },
    { h: "Kandungan dan sifat ilmiah", p: ["Kandungan disediakan untuk pendidikan dan pembangunan diri. Ia bukan fatwa rasmi dan tidak menggantikan rujukan kepada pihak berautoriti agama atau nasihat profesional. Status setiap penyelidikan (cadangan, sedang dijalankan, diterbitkan) dinyatakan dengan jelas."] },
    { h: "Penggunaan yang dilarang", ul: ["Menyalin, mengedar semula atau menjual kandungan berbayar.", "Mengikis (scraping) kandungan secara automatik.", "Cubaan memintas kawalan keselamatan atau akses.", "Menghantar kandungan yang menyalahi undang-undang melalui borang."] },
    { h: "Pembelian", p: ["Buku dan produk digital BENABI dijual terus di BENABI.my (apabila Kedai Digital dibuka) dan melalui kedai BENABI di Shopee. Bagi pembelian terus, terma harga dan bayaran balik dinyatakan dalam Polisi Bayaran Balik. Bagi pesanan Shopee, bayaran, penghantaran dan pemulangan tertakluk kepada terma Shopee. Penggunaan produk digital tertakluk kepada Lesen Produk Digital BENABI."] },
    { h: "Had liabiliti", p: ["Laman disediakan \"sebagaimana adanya\". Setakat yang dibenarkan undang-undang, kami tidak bertanggungjawab atas kerugian tidak langsung akibat penggunaan laman ini."] },
    { h: "Undang-undang", p: ["Terma ini ditadbir oleh undang-undang Malaysia."] },
    { h: "Perubahan", p: ["Terma boleh dikemas kini dari semasa ke semasa. Versi dan tarikh dinyatakan di bahagian atas dokumen."] },
  ],
};

export const refund: Policy = {
  title: "Polisi Bayaran Balik",
  version: V,
  intro: "Polisi ini terpakai kepada pembelian terus di BENABI.my (Kedai Digital belum dibuka). Bagi pesanan melalui Shopee, pemulangan dan bayaran balik dimohon melalui proses Shopee.",
  sections: [
    { h: "Produk digital", p: ["Produk digital (e-book, komik, modul) diberikan akses serta-merta selepas pembayaran disahkan. Oleh itu, bayaran balik secara amnya tidak diberikan selepas fail dimuat turun atau dibuka, kecuali seperti di bawah."] },
    { h: "Bila bayaran balik diberikan", ul: ["Caj berganda bagi produk yang sama.", "Fail rosak atau tidak boleh dibuka dan kami tidak dapat membetulkannya dalam tempoh munasabah.", "Produk yang diterima berbeza secara material daripada penerangan.", "Akses tidak diberikan walaupun pembayaran berjaya."] },
    { h: "Cara memohon", p: ["Hubungi kami dalam tempoh 14 hari dari tarikh pembelian dengan nombor pesanan dan penerangan masalah. Bayaran balik yang diluluskan dibuat melalui kaedah pembayaran asal dan akses kepada produk akan ditarik balik."] },
    { h: "Hak pengguna", p: ["Polisi ini tidak menjejaskan hak anda di bawah Akta Perlindungan Pengguna 1999 dan undang-undang lain yang terpakai."] },
  ],
};

export const copyright: Policy = {
  title: "Notis Hak Cipta",
  version: V,
  sections: [
    { h: "Pemilikan", p: ["Kecuali dinyatakan sebaliknya, teks, reka bentuk, ilustrasi, watak Komik Turath dan perisian di BENABI.my adalah hak cipta BENABI dan dilindungi Akta Hak Cipta 1987."] },
    { h: "Teks sumber dan petikan", p: ["Petikan al-Quran, hadis dan kitab turath dinyatakan sumbernya. Terjemahan, penjelasan, adaptasi dan ilustrasi BENABI adalah karya terbitan yang dilindungi hak cipta."] },
    { h: "Penggunaan yang dibenarkan", ul: ["Memetik bahagian pendek untuk tujuan ilmiah, ulasan atau pengajaran dengan penghargaan penuh dan pautan kepada sumber.", "Berkongsi pautan ke halaman awam."] },
    { h: "Perlukan kebenaran", ul: ["Menerbitkan semula artikel penuh, bab buku atau halaman komik.", "Menggunakan watak, logo atau ilustrasi BENABI.", "Menggunakan kandungan untuk melatih model AI."] },
    { h: "Laporan pelanggaran", p: ["Jika anda percaya kandungan di laman ini melanggar hak cipta anda, hubungi kami dengan butiran karya dan lokasi kandungan. Kami akan menyemak dan bertindak segera."] },
  ],
};

export const licence: Policy = {
  title: "Lesen Produk Digital",
  version: V,
  intro: "Lesen ini akan terpakai kepada setiap pembelian produk digital apabila Kedai Digital dibuka.",
  sections: [
    { h: "Pemberian lesen", p: ["Pembelian memberi anda lesen peribadi, tidak eksklusif dan tidak boleh dipindah milik untuk membaca dan menggunakan produk bagi kegunaan sendiri. Pembelian tidak memindahkan hak cipta."] },
    { h: "Edisi Rumi & Jawi", p: ["Satu pembelian memberi akses kepada edisi Rumi dan Jawi bagi judul yang sama apabila kedua-duanya tersedia."] },
    { h: "Dibenarkan", ul: ["Membaca pada peranti peribadi anda.", "Mencetak untuk kegunaan peribadi atau keluarga.", "Guru: menggunakan dalam kelas sendiri untuk pengajaran, tanpa mengedarkan fail."] },
    { h: "Tidak dibenarkan", ul: ["Berkongsi, menjual atau memuat naik fail ke laman lain atau kumpulan media sosial.", "Membuang tera air atau maklumat lesen.", "Penggunaan institusi (sekolah, universiti, organisasi) tanpa lesen institusi."] },
    { h: "Lesen institusi", p: ["Untuk penggunaan di seluruh sekolah atau organisasi, sila mohon lesen institusi melalui halaman Kerjasama."] },
    { h: "Penamatan", p: ["Pelanggaran lesen boleh menyebabkan akses ditarik balik tanpa bayaran balik."] },
  ],
};
