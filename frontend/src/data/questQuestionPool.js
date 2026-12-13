/**
 * Bank Soal Acak per Maskot / Kategori (11 Kategori × 3 Skenario = 33 Skenario)
 * Setiap skenario memiliki konteks lawan bicara, kanal, tujuan, nuansa budaya,
 * kondisi paralinguistik terkontrol, serta insight edukatif non-judgmental.
 */

export const MASCOT_QUESTION_POOL = [
  // =========================================================
  // 01 — SAPA (Kesopanan Positif)
  // =========================================================
  {
    scenario_id: 'SCN-C01-A',
    target_category_code: 1,
    expected_perception: 'Sopan',
    interlocutor: 'Dosen Pembimbing',
    channel: 'DM / Chat Pribadi',
    goal: 'Konfirmasi jadwal bimbingan',
    cultural_nuance: 'Konteks Tinggi • Formal Akademik',
    context_story: 'Kamu mengirim pengingat jadwal bimbingan skripsi, lalu dosen membalas di sela kesibukan.',
    variant_condition: 'emoji_pray',
    question_text: 'Baik, terima kasih sudah mengingatkan ya. Nanti kita bertemu jam 14.00 di ruang lab 🙏',
    educational_insight:
      'Apresiasi langsung ("terima kasih") dipadukan dengan emoji 🙏 memperkuat kehangatan dan kesantunan positif dalam komunikasi akademik di Indonesia.',
  },
  {
    scenario_id: 'SCN-C01-B',
    target_category_code: 1,
    expected_perception: 'Sopan',
    interlocutor: 'Teman Seangkatan',
    channel: 'Grup Diskusi Tugas',
    goal: 'Apresiasi kontribusi kelompok',
    cultural_nuance: 'Kolektivis • Hangat & Suportif',
    context_story: 'Salah satu anggota tim baru saja menyelesaikan desain slide presentasi lebih awal.',
    variant_condition: 'emoji_pray',
    question_text: 'Keren banget hasilnya! Makasih banyak ya sudah bantu rapiin slide kita duluan 🙏',
    educational_insight:
      'Pujian tulus yang spesifik pada kontribusi rekan kerja membangun rasa dihargai dan iklim kolaborasi yang positif di grup.',
  },
  {
    scenario_id: 'SCN-C01-C',
    target_category_code: 1,
    expected_perception: 'Sopan',
    interlocutor: 'Rekan Komunitas Kampus',
    channel: 'Forum Publik / Grup Besar',
    goal: 'Menyambut informasi acara',
    cultural_nuance: 'Norma Digital • Antusiasme Positif',
    context_story: 'Panitia acara kampus mengumumkan pendaftaran lomba inovasi komunikasi resmi dibuka.',
    variant_condition: 'capslock',
    question_text: 'KEREN BANGET ACARANYA! Terima kasih panitia, semangat terus persiapannya ya!',
    educational_insight:
      'Menariknya, CAPSLOCK pada kata positif ("KEREN BANGET") yang diikuti apresiasi justru terbaca sebagai antusiasme dan kesopanan positif, bukan amarah.',
  },

  // =========================================================
  // 02 — RAMA (Kesopanan Negatif / Formal & Mitigasi)
  // =========================================================
  {
    scenario_id: 'SCN-C02-A',
    target_category_code: 2,
    expected_perception: 'Sopan',
    interlocutor: 'Atasan / Supervisor Magang',
    channel: 'DM / Chat Kerja',
    goal: 'Memberi masukan revisi draf',
    cultural_nuance: 'Profesional • Jelas & Menjaga Muka',
    context_story: 'Supervisor meninjau poster kampanye sebelum rapat klien sore ini.',
    variant_condition: 'no_emoji',
    question_text: 'Konsepnya sudah baik, namun mohon izin untuk menyesuaikan ukuran font agar sesuai panduan merek.',
    educational_insight:
      'Kesopanan negatif menghormati ruang dan profesionalitas lawan bicara lewat struktur apresiasi + permintaan perbaikan yang lugas tanpa menyudutkan.',
  },
  {
    scenario_id: 'SCN-C02-B',
    target_category_code: 2,
    expected_perception: 'Sopan',
    interlocutor: 'Kenalan Baru Lintas Budaya',
    channel: 'Forum Publik / Komunitas',
    goal: 'Menyampaikan perbedaan pendapat halus',
    cultural_nuance: 'Lintas Budaya • Direct vs Indirect',
    context_story: 'Rekan dari daerah dengan gaya komunikasi langsung menanggapi rencana anggaran acara.',
    variant_condition: 'emoji_sweat',
    question_text: 'Mohon maaf agak blak-blakan, menurut saya anggarannya bisa kita hemat di pos konsumsi 😅',
    educational_insight:
      'Penanda mitigasi ("mohon maaf") ditambah emoji 😅 menjembatani gaya komunikasi langsung agar tetap terasa santun dan tidak menyerang pribadi.',
  },
  {
    scenario_id: 'SCN-C02-C',
    target_category_code: 2,
    expected_perception: 'Sopan',
    interlocutor: 'Dosen Mata Kuliah',
    channel: 'DM / Chat Pribadi',
    goal: 'Menolak permintaan secara halus',
    cultural_nuance: 'Hirarkis • Formal & Hati-hati',
    context_story: 'Mahasiswa mengonfirmasi jadwal kelas pengganti yang berbenturan dengan jadwal praktikum lain.',
    variant_condition: 'emoji_pray',
    question_text: 'Mohon maaf Bapak/Ibu, izin menyampaikan bahwa di jam tersebut saya ada jadwal praktikum wajib 🙏',
    educational_insight:
      'Penggunaan "mohon maaf" dan "izin menyampaikan" adalah strategi kesopanan negatif klasik untuk mengurangi beban penolakan pada relasi hirarkis.',
  },

  // =========================================================
  // 03 — SINDI (Sarkastik)
  // =========================================================
  {
    scenario_id: 'SCN-C03-A',
    target_category_code: 3,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Teman Seangkatan',
    channel: 'Grup Diskusi Tugas',
    goal: 'Menyindir keterlambatan anggota',
    cultural_nuance: 'Pasif-Agresif • Pujian Terbalik',
    context_story: 'Seorang anggota baru muncul di grup tepat saat laporan kelompok selesai dikumpulkan.',
    variant_condition: 'emoji_upside_down',
    question_text: 'Wah rajin banget ya, baru nongol pas semua tugasnya udah selesai dikumpulin 🙃',
    educational_insight:
      'Pujian ("rajin banget") yang berlawanan dengan fakta ditambah emoji 🙃 adalah ciri khas sarkasme. Meski tanpa kata kasar, dampaknya tetap mengancam muka.',
  },
  {
    scenario_id: 'SCN-C03-B',
    target_category_code: 3,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Atasan / Supervisor Magang',
    channel: 'DM / Chat Kerja',
    goal: 'Mengomentari revisi yang terlewat',
    cultural_nuance: 'Profesional • Risiko Salah Tafsir',
    context_story: 'Kamu mengirim draf revisi yang masih memuat typo pada judul utama.',
    variant_condition: 'emoji_smile',
    question_text: 'Hebat sih, brief-nya udah dikirim tiga hari lalu tapi kayaknya belum sempat dibaca ya 🙂',
    educational_insight:
      'Kombinasi pujian semu ("hebat sih") dan emoji senyum datar 🙂 sering dibaca sebagai sindiran dingin di ruang kerja digital.',
  },
  {
    scenario_id: 'SCN-C03-C',
    target_category_code: 3,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Layanan Publik / Admin',
    channel: 'Forum Publik / Komentar',
    goal: 'Mengkritik lambatnya respons',
    cultural_nuance: 'Media Sosial • Sarkasme Netizen',
    context_story: 'Pengguna mengeluhkan antrean sistem pendaftaran online yang lambat sejak pagi.',
    variant_condition: 'no_emoji',
    question_text: 'Layanan super cepat ya, cuma nunggu tiga jam doang buat dapat balasan template.',
    educational_insight:
      'Frasa "super cepat" yang disandingkan dengan "nunggu tiga jam doang" membentuk kontras sarkastik yang menyindir kualitas layanan.',
  },

  // =========================================================
  // 04 — CEMO (Menghina)
  // =========================================================
  {
    scenario_id: 'SCN-C04-A',
    target_category_code: 4,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Rekan Forum Publik',
    channel: 'Forum Publik / Komentar',
    goal: 'Menanggapi perbedaan opini',
    cultural_nuance: 'Serangan Pribadi (Ad Hominem)',
    context_story: 'Diskusi hangat mengenai kebijakan transportasi kampus di kolom komentar publik.',
    variant_condition: 'no_emoji',
    question_text: 'Argumen kok dangkal banget sih, kelihatan banget nggak pernah baca buku ya.',
    educational_insight:
      'Menyerang kapasitas pribadi lawan bicara ("nggak pernah baca buku") termasuk kategori menghina yang merusak ruang diskusi sehat.',
  },
  {
    scenario_id: 'SCN-C04-B',
    target_category_code: 4,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Teman Seangkatan',
    channel: 'Grup Diskusi Tugas',
    goal: 'Mengomentari kesalahan slide',
    cultural_nuance: 'Kolektivis • Mengancam Muka di Publik',
    context_story: 'Salah satu teman salah memasukkan grafik data pada draf awal presentasi.',
    variant_condition: 'emoji_upside_down',
    question_text: 'Bikin grafik gitu aja nggak becus, pantesan nilai kelompok kita jeblok mulu 🙃',
    educational_insight:
      'Label merendahkan ("nggak becus") di depan anggota grup lain mempermalukan lawan bicara secara langsung dan mematikan motivasi kolaborasi.',
  },
  {
    scenario_id: 'SCN-C04-C',
    target_category_code: 4,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Kenalan Baru Lintas Budaya',
    channel: 'Forum Publik / Komunitas',
    goal: 'Mengomentari logat / gaya bicara',
    cultural_nuance: 'Sensitivitas Lintas Budaya',
    context_story: 'Seorang peserta baru memperkenalkan diri menggunakan gaya bahasa daerahnya.',
    variant_condition: 'no_emoji',
    question_text: 'Gaya ngomongnya kampungan banget sih, belajar komunikasi modern dulu gih.',
    educational_insight:
      'Merendahkan latar budaya atau gaya bahasa seseorang ("kampungan") adalah bentuk penghinaan yang bertentangan dengan prinsip komunikasi lintas budaya.',
  },

  // =========================================================
  // 05 — RONI (Ironi)
  // =========================================================
  {
    scenario_id: 'SCN-C05-A',
    target_category_code: 5,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Rekan Komunitas Kampus',
    channel: 'Grup Diskusi',
    goal: 'Mengomentari jadwal yang molor',
    cultural_nuance: 'Kontras Janji vs Realita',
    context_story: 'Rapat yang dijadwalkan pukul 19.00 tepat baru dimulai pukul 20.30.',
    variant_condition: 'emoji_smile',
    question_text: 'Katanya rapat "tepat waktu", tapi jam setengah sembilan baru buka laptop 🙂',
    educational_insight:
      'Ironi menyoroti kontras antara pernyataan ideal ("tepat waktu") dan kenyataan di lapangan, yang jika disampaikan dingin bisa terasa menyudutkan.',
  },
  {
    scenario_id: 'SCN-C05-B',
    target_category_code: 5,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Admin / Penyelenggara',
    channel: 'Forum Publik / Komentar',
    goal: 'Menanggapi gangguan teknis',
    cultural_nuance: 'Publik Digital • Nada Datar Ironis',
    context_story: 'Webinar bertema "Transformasi Digital" terputus koneksinya tiga kali berturut-turut.',
    variant_condition: 'no_emoji',
    question_text: 'Lucu ya, seminar soal koneksi masa depan tapi audionya putus-putus terus dari tadi.',
    educational_insight:
      'Meski tidak menggunakan kata kasar, sorotan ironis di ruang publik kerap dipersepsikan kurang empatik terhadap kendala teknis panitia.',
  },
  {
    scenario_id: 'SCN-C05-C',
    target_category_code: 5,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Teman Seangkatan',
    channel: 'DM / Chat Pribadi',
    goal: 'Menanggapi janji kerja kelompok',
    cultural_nuance: 'Relasi Peer • Sindiran Realita',
    context_story: 'Teman yang kemarin bilang "pasti beres malam ini" ternyata belum mulai mengerjakan.',
    variant_condition: 'emoji_sweat',
    question_text: 'Oh jadi definisi "pasti beres malam ini" itu artinya baru dibuka besok pagi ya 😅',
    educational_insight:
      'Penggunaan tanda kutip pada janji sebelumnya menciptakan efek ironi. Meski ada emoji 😅, nada kekecewaannya tetap terasa cukup tajam.',
  },

  // =========================================================
  // 06 — BARA (Memarahi)
  // =========================================================
  {
    scenario_id: 'SCN-C06-A',
    target_category_code: 6,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Teman Seangkatan',
    channel: 'Grup Diskusi Tugas',
    goal: 'Menuntut penyelesaian slide',
    cultural_nuance: 'Digital Shouting • CAPSLOCK',
    context_story: 'H-2 jam sebelum presentasi, bagian kesimpulan masih belum diunggah ke folder bersama.',
    variant_condition: 'capslock',
    question_text: 'KERJAIN SEKARANG JUGA BAGIANMU, JANGAN BIKIN SATU KELOMPOK KENA IMBASNYA!',
    educational_insight:
      'Kalimat perintah keras berbalut huruf kapital penuh (CAPSLOCK) dipersepsikan sebagai membentak secara digital dan memicu respons defensif.',
  },
  {
    scenario_id: 'SCN-C06-B',
    target_category_code: 6,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Panitia / Admin Grup',
    channel: 'Forum Publik / Grup Besar',
    goal: 'Menanggapi pertanyaan berulang',
    cultural_nuance: 'Emosi Tinggi di Ruang Publik',
    context_story: 'Beberapa peserta menanyakan lokasi ruangan yang sebenarnya sudah tertulis di poster.',
    variant_condition: 'capslock',
    question_text: 'UDAH DIBILANG BERKALI-KALI BACA POSTERNYA, KENAPA SUSAH BANGET SIH PAHAM?!',
    educational_insight:
      'Nada memarahi dengan CAPSLOCK dan tanda "?!" di grup besar membuat peserta lain takut bertanya dan merusak kenyamanan forum.',
  },
  {
    scenario_id: 'SCN-C06-C',
    target_category_code: 6,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Rekan Organisasi',
    channel: 'DM / Chat Kerja',
    goal: 'Merespons kesalahan jadwal',
    cultural_nuance: 'Hirarkis • Luapan Amarah',
    context_story: 'Terjadi miskomunikasi pengiriman undangan rapat ke tamu eksternal.',
    variant_condition: 'exclamation_triple',
    question_text: 'Kamu ini gimana sih kerjanya, hal sepele begini aja bisa salah fatal!!!',
    educational_insight:
      'Menyalahkan secara emosional disertai tanda seru berulang (!!!) tergolong memarahi dan tidak membantu mencari solusi perbaikan cepat.',
  },

  // =========================================================
  // 07 — TEGU (Teguran)
  // =========================================================
  {
    scenario_id: 'SCN-C07-A',
    target_category_code: 7,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Teman Seangkatan',
    channel: 'Grup Diskusi Tugas',
    goal: 'Mengingatkan tenggat waktu',
    cultural_nuance: 'Kolektivis • Nada Mendesak',
    context_story: 'Waktu pengumpulan tugas tinggal 3 jam lagi dan satu bagian masih kosong.',
    variant_condition: 'exclamation_triple',
    question_text: 'Tolong segera dilengkapi bagianmu sekarang, deadline tinggal 3 jam lagi!!!',
    educational_insight:
      'Meskipun memakai kata "tolong", tanda seru berulang (!!!) di grup publik mengubah pengingat menjadi teguran keras yang terasa menekan.',
  },
  {
    scenario_id: 'SCN-C07-B',
    target_category_code: 7,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Kenalan Baru',
    channel: 'Forum Publik / Komunitas',
    goal: 'Menertibkan topik diskusi',
    cultural_nuance: 'Langsung & Kaku',
    context_story: 'Anggota baru mengirim pesan promosi ringan di kanal diskusi materi.',
    variant_condition: 'no_emoji',
    question_text: 'Baca aturan grup dulu sebelum posting, jangan asal kirim pesan di sini.',
    educational_insight:
      'Teguran imperatif tanpa sapaan pembuka ("jangan asal kirim") terasa kaku dan mengintimidasi anggota baru dibanding arahan yang lebih ramah.',
  },
  {
    scenario_id: 'SCN-C07-C',
    target_category_code: 7,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Rekan Kerja Tim',
    channel: 'Grup Kerja',
    goal: 'Menegur keterlambatan hadir',
    cultural_nuance: 'Profesional • Face-Threatening',
    context_story: 'Seorang anggota terlambat 15 menit masuk ruang rapat daring.',
    variant_condition: 'emoji_smile',
    question_text: 'Lain kali tolong hargai waktu teman-teman yang sudah datang tepat waktu ya 🙂',
    educational_insight:
      'Teguran langsung di grup umum ditambah emoji 🙂 sering terasa pasif-agresif; akan lebih efektif bila disampaikan secara personal.',
  },

  // =========================================================
  // 08 — CECI (Kritik Berlebihan)
  // =========================================================
  {
    scenario_id: 'SCN-C08-A',
    target_category_code: 8,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Kenalan Baru Lintas Budaya',
    channel: 'Forum Publik / Komunitas',
    goal: 'Mengomentari proposal kegiatan',
    cultural_nuance: 'Kritik Absolut Tanpa Solusi',
    context_story: 'Peserta memaparkan ide program kerja baru di forum kolaborasi.',
    variant_condition: 'exclamation_triple',
    question_text: 'Ide ini gagal total dan sama sekali tidak masuk akal, mending dibatalkan saja semuanya!!!',
    educational_insight:
      'Menggunakan kata absolut ("gagal total", "sama sekali tidak masuk akal") disertai "!!!" adalah kritik berlebihan yang menutup ruang dialog.',
  },
  {
    scenario_id: 'SCN-C08-B',
    target_category_code: 8,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Rekan Tim Kreatif',
    channel: 'Grup Kerja',
    goal: 'Menilai desain publikasi',
    cultural_nuance: 'Menghakimi Karya Tanpa Masukan',
    context_story: 'Desainer tim mengunggah opsi pertama poster acara kampus.',
    variant_condition: 'no_emoji',
    question_text: 'Desainnya berantakan parah, warnanya norak, pokoknya nggak layak tampil sama sekali.',
    educational_insight:
      'Kritik yang hanya menghakimi keseluruhan hasil ("berantakan parah", "nggak layak") tanpa saran perbaikan spesifik termasuk kritik berlebihan.',
  },
  {
    scenario_id: 'SCN-C08-C',
    target_category_code: 8,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Pembicara / Pemateri',
    channel: 'Forum Publik / Komentar',
    goal: 'Mengulas presentasi',
    cultural_nuance: 'Publik Digital • Hiperbolis',
    context_story: 'Komentar peserta di kolom chat setelah sesi presentasi mahasiswa selesai.',
    variant_condition: 'no_emoji',
    question_text: 'Presentasinya membosankan banget dari awal sampai akhir, buang-buang waktu aja.',
    educational_insight:
      'Penilaian menyeluruh yang melebih-lebihkan kekurangan ("buang-buang waktu") menyakitkan dan tidak membantu pembicara berkembang.',
  },

  // =========================================================
  // 09 — PANTIK (Provokatif)
  // =========================================================
  {
    scenario_id: 'SCN-C09-A',
    target_category_code: 9,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Rekan Forum Publik',
    channel: 'Forum Publik / Komentar',
    goal: 'Memancing perdebatan panas',
    cultural_nuance: 'Tantangan Konfrontatif',
    context_story: 'Diskusi terbuka soal pilihan metode riset kualitatif vs kuantitatif.',
    variant_condition: 'no_emoji',
    question_text: 'Kalau cuma berani komentar di belakang sih gampang, sini debat terbuka kalau memang paham!',
    educational_insight:
      'Kalimat menantang ("sini debat terbuka") bertujuan memancing emosi dan mengubah diskusi sehat menjadi konflik personal.',
  },
  {
    scenario_id: 'SCN-C09-B',
    target_category_code: 9,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Teman Seangkatan',
    channel: 'Grup Diskusi',
    goal: 'Memancing reaksi kelompok lain',
    cultural_nuance: 'Mengadu Domba / Menyulut Emosi',
    context_story: 'Terjadi perbedaan pilihan tema acara antara dua divisi kepanitiaan.',
    variant_condition: 'emoji_upside_down',
    question_text: 'Coba deh lihat divisi sebelah, katanya paling sibuk tapi progresnya nol besar tuh 🙃',
    educational_insight:
      'Membandingkan secara sinis untuk menyulut reaksi pihak lain adalah perilaku provokatif yang memecah kekompakan tim.',
  },
  {
    scenario_id: 'SCN-C09-C',
    target_category_code: 9,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Warganet / Publik',
    channel: 'Forum Publik / Media Sosial',
    goal: 'Menanggapi perbedaan budaya',
    cultural_nuance: 'Generalisasi Memancing Konflik',
    context_story: 'Utas media sosial membahas perbedaan kebiasaan komunikasi antar daerah.',
    variant_condition: 'exclamation_triple',
    question_text: 'Memang orang dari sana rata-rata begitu semua kok, ayo bantah kalau nggak setuju!!!',
    educational_insight:
      'Generalisasi kelompok disertai tantangan ("ayo bantah") sangat provokatif dan berisiko memicu konflik lintas budaya di ruang digital.',
  },

  // =========================================================
  // 10 — SAMBAT (Keluhan / Emosional)
  // =========================================================
  {
    scenario_id: 'SCN-C10-A',
    target_category_code: 10,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Staf / Admin Layanan',
    channel: 'Forum Publik / Komentar',
    goal: 'Meluapkan frustrasi sistem error',
    cultural_nuance: 'Ekspresi Lelah & Frustrasi',
    context_story: 'Portal akademik sempat melambat saat periode pengisian rencana studi.',
    variant_condition: 'exclamation_triple',
    question_text: 'Capek banget dari pagi sistem error terus nggak kelar-kelar, bikin stres aja deh!!!',
    educational_insight:
      'Keluhan yang sarat muatan emosi ("capek banget", "bikin stres") wajar dirasakan, namun di ruang publik dengan "!!!" dapat terbaca sebagai luapan ketidaksopanan emosional.',
  },
  {
    scenario_id: 'SCN-C10-B',
    target_category_code: 10,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Teman Seangkatan',
    channel: 'Grup Diskusi Tugas',
    goal: 'Mengeluhkan beban tugas',
    cultural_nuance: 'Defensif & Emosional',
    context_story: 'Kelompok sedang membagi ulang tugas agar selesai tepat waktu.',
    variant_condition: 'no_emoji',
    question_text: 'Kok aku terus sih yang kebagian bagian susah, males banget lama-lama ngerjainnya.',
    educational_insight:
      'Menyampaikan rasa lelah secara defensif ("males banget") tanpa usulan pembagian ulang yang jelas cenderung menurunkan semangat tim.',
  },
  {
    scenario_id: 'SCN-C10-C',
    target_category_code: 10,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Dosen / Koordinator',
    channel: 'DM / Chat Pribadi',
    goal: 'Menanyakan kepastian nilai',
    cultural_nuance: 'Mendesak & Kurang Menahan Emosi',
    context_story: 'Mahasiswa gelisah menunggu pengumuman jadwal sidang.',
    variant_condition: 'no_emoji',
    question_text: 'Kapan sih kepastiannya keluar? Dari kemarin nunggu nggak jelas gini bikin pusing banget.',
    educational_insight:
      'Meluapkan kegelisahan secara langsung ("nggak jelas gini bikin pusing") pada relasi formal kurang tepat secara pragmatik meski maksudnya sekadar menanyakan jadwal.',
  },

  // =========================================================
  // 11 — GEMA (Bahasa Berulang)
  // =========================================================
  {
    scenario_id: 'SCN-C11-A',
    target_category_code: 11,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Teman Seangkatan',
    channel: 'Grup Diskusi Tugas',
    goal: 'Memanggil anggota yang belum membalas',
    cultural_nuance: 'Pengulangan Kata & Tanda Baca',
    context_story: 'Pesan penting di grup belum dibaca oleh salah satu anggota selama satu jam.',
    variant_condition: 'capslock',
    question_text: 'WOY WOY WOY BALAS DONGGG PARAHHH BANGETTT SIH DIREAD DOANG!!!',
    educational_insight:
      'Pengulangan kata ("WOY WOY WOY"), pemanjangan huruf ("DONGGG", "PARAHHH"), dan tanda seru berulang meningkatkan tekanan emosional secara drastis.',
  },
  {
    scenario_id: 'SCN-C11-B',
    target_category_code: 11,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Admin / Panitia',
    channel: 'DM / Chat Pribadi',
    goal: 'Meminta balasan cepat',
    cultural_nuance: 'Spamming / Tanda Tanya Berulang',
    context_story: 'Peserta mengirim pesan beruntun karena tautan sertifikat belum masuk email.',
    variant_condition: 'exclamation_triple',
    question_text: 'Halo kak haloooo linknya manaaa???? Kok belum dikirim-kirim sih??? Cepetan dongggg!!!',
    educational_insight:
      'Pemanjangan vokal ("haloooo", "manaaa", "dongggg") serta rentetan "????" dan "!!!" menciptakan kesan tidak sabar dan mendesak.',
  },
  {
    scenario_id: 'SCN-C11-C',
    target_category_code: 11,
    expected_perception: 'Tidak Sopan',
    interlocutor: 'Rekan Forum Publik',
    channel: 'Forum Publik / Komentar',
    goal: 'Merespons kabar mengejutkan',
    cultural_nuance: 'Heboh Berulang di Forum Resmi',
    context_story: 'Pengumuman perubahan jadwal ujian diumumkan di kanal resmi fakultas.',
    variant_condition: 'exclamation_triple',
    question_text: 'APAAA SIHHH INI KOK MENDADAK BANGETTT SIHHH GAK JELASSS!!!',
    educational_insight:
      'Kombinasi huruf berulang ("APAAA", "SIHHH", "BANGETTT") dengan CAPSLOCK di kanal resmi terbaca sebagai reaksi heboh yang kurang santun.',
  },
]

export const DEFAULT_REPLY_OPTIONS_BY_PERCEPTION = {
  Sopan: [
    {
      id: 'opt_warm_appreciate',
      label: 'Hangat & Menghargai',
      text: 'Terima kasih banyak atas informasinya! Sangat membantu dan jelas 🙏',
      perception: 'Sopan',
      category_code: 1,
    },
    {
      id: 'opt_polite_formal',
      label: 'Formal & Rapi',
      text: 'Baik, terima kasih konfirmasinya. Izin menyesuaikan dengan arahan tersebut.',
      perception: 'Sopan',
      category_code: 2,
    },
    {
      id: 'opt_cold_short',
      label: 'Singkat / Kurang Ramah',
      text: 'Ya udah terserah aja deh, ribet banget.',
      perception: 'Tidak Sopan',
      category_code: 10,
    },
  ],
  'Tidak Sopan': [
    {
      id: 'opt_deescalate',
      label: 'Meredam & Solutif',
      text: 'Mohon maaf atas ketidaknyamanannya. Mari kita selesaikan pelan-pelan bersama ya 🙏',
      perception: 'Sopan',
      category_code: 1,
    },
    {
      id: 'opt_clarify_calm',
      label: 'Klarifikasi Tenang',
      text: 'Izin meluruskan ya, maksud saya bukan mengabaikan—mari kita cek detailnya bareng.',
      perception: 'Sopan',
      category_code: 2,
    },
    {
      id: 'opt_retaliate',
      label: 'Membalas Tajam',
      text: 'Santai aja kali, nggak usah ngegas gitu juga!',
      perception: 'Tidak Sopan',
      category_code: 7,
    },
  ],
}
