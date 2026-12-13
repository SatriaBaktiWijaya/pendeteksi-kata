import { TAXONOMY_BY_CODE, getCategoryMeta } from './samples.js'
import {
  DEFAULT_REPLY_OPTIONS_BY_PERCEPTION,
  MASCOT_QUESTION_POOL,
} from './questQuestionPool.js'

export const QUEST_TELEMETRY_STORAGE_KEY = 'asik_quest_telemetry_v1'
export const UNLOCKED_MASCOTS_STORAGE_KEY = 'asik_unlocked_mascots'
export const STARTER_UNLOCKED_CODES = [1, 2]
export const ALL_MASCOT_CODES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

// Feature flag: aktifkan sistem kunci/buka 11 maskot (starter: Sapa & Rama)
export const ENABLE_MASCOT_LOCK = true

export function loadUnlockedMascots() {
  try {
    const raw = window.localStorage.getItem(UNLOCKED_MASCOTS_STORAGE_KEY)
    if (!raw) return [...STARTER_UNLOCKED_CODES]
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return [...STARTER_UNLOCKED_CODES]
    const normalized = Array.from(
      new Set([...STARTER_UNLOCKED_CODES, ...parsed.map((n) => Number(n)).filter((n) => n >= 1 && n <= 11)]),
    ).sort((a, b) => a - b)
    return normalized
  } catch {
    return [...STARTER_UNLOCKED_CODES]
  }
}

export function unlockMascotByCode(code) {
  const numeric = Number(code)
  const current = loadUnlockedMascots()
  if (!numeric || numeric < 1 || numeric > 11 || current.includes(numeric)) {
    return { unlockedCodes: current, isNewlyUnlocked: false }
  }
  const next = [...current, numeric].sort((a, b) => a - b)
  try {
    window.localStorage.setItem(UNLOCKED_MASCOTS_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
  return { unlockedCodes: next, isNewlyUnlocked: true }
}

function shuffleArray(items) {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function computeCommunicationPersona({ correctCount = 0, totalCount = 5, maxStreak = 0, sessionTelemetry = [] }) {
  const accuracy = totalCount > 0 ? correctCount / totalCount : 0
  const correctByCode = new Map()
  for (const row of sessionTelemetry) {
    if (row.is_correct) {
      const c = Number(row.target_category_code || row.detected_category_code) || 1
      correctByCode.set(c, (correctByCode.get(c) || 0) + 1)
    }
  }

  let dominantCode = 1
  let maxHits = -1
  for (const [code, hits] of correctByCode.entries()) {
    if (hits > maxHits) {
      maxHits = hits
      dominantCode = code
    }
  }

  if (maxStreak >= 4 || accuracy === 1) {
    return {
      title: 'Diplomat Digital',
      subtitle: 'Kepekaan pragmatikmu luar biasa tajam lintas konteks & budaya!',
      dominantCode: dominantCode || 1,
      badge: 'Sempurna',
    }
  }
  if (dominantCode === 3 || dominantCode === 5) {
    return {
      title: 'Radar Sarkasme',
      subtitle: 'Pujian terbalik dan ironi halus hampir tak pernah lolos dari pantauanmu.',
      dominantCode,
      badge: 'Jeli Sindiran',
    }
  }
  if (dominantCode === 6 || dominantCode === 11) {
    return {
      title: 'Pawang Capslock',
      subtitle: 'Kamu jago membedakan nada membentak vs antusiasme di ruang digital.',
      dominantCode,
      badge: 'Ahli Paralinguistik',
    }
  }
  if (dominantCode === 1 || dominantCode === 2) {
    return {
      title: 'Penjaga Ruang Santun',
      subtitle: 'Kamu konsisten merawat kehangatan dan kesantunan dalam berinteraksi.',
      dominantCode,
      badge: 'Santun & Empatik',
    }
  }
  if (accuracy >= 0.6) {
    return {
      title: 'Detektif Pragmatik',
      subtitle: 'Kamu sigap menangkap nuansa tersembunyi di balik teks & tanda baca.',
      dominantCode,
      badge: 'Analitis',
    }
  }
  return {
    title: 'Penjelajah Lintas Budaya',
    subtitle: 'Setiap ronde adalah bekal berharga memahami ragam gaya komunikasi digital!',
    dominantCode: 2,
    badge: 'Terus Bertumbuh',
  }
}

export const VARIANT_CONDITIONS = {
  emoji_pray: { code: 1, label: 'Emoji 🙏 (Memohon/Santun)', short: 'Emoji 🙏', group: 'emoji' },
  emoji_sweat: { code: 2, label: 'Emoji 😅 (Canggung/Meringankan)', short: 'Emoji 😅', group: 'emoji' },
  emoji_smile: { code: 3, label: 'Emoji 🙂 (Senyum Datar/Ambigu)', short: 'Emoji 🙂', group: 'emoji' },
  emoji_upside_down: { code: 4, label: 'Emoji 🙃 (Sarkasme Halus)', short: 'Emoji 🙃', group: 'emoji' },
  no_emoji: { code: 5, label: 'Tanpa Emoji (Teks Polos)', short: 'Tanpa Emoji', group: 'neutral' },
  exclamation_triple: { code: 6, label: 'Tanda Seru Berulang (!!!)', short: 'Tanda Seru !!!', group: 'punctuation' },
  capslock: { code: 7, label: 'Huruf Kapital Penuh (CAPSLOCK)', short: 'CAPSLOCK', group: 'capslock' },
}

export const RESPONDENT_PROFILE_OPTIONS = {
  ageGroups: ['< 20 tahun', '20–24 tahun', '25–34 tahun', '35+ tahun'],
  culturalBackgrounds: [
    'Jawa',
    'Sunda',
    'Sumatra (Minang/Batak/Melayu)',
    'Betawi / Jabodetabek',
    'Kalimantan / Sulawesi',
    'Bali / Nusa Tenggara / Timur',
    'Campuran / Lainnya',
  ],
  roles: ['Mahasiswa', 'Dosen / Peneliti', 'Profesional / Pekerja', 'Umum'],
}

export const BATCH_PRESETS = ['IKOM-2026-A', 'IKOM-2026-B', 'PRAGMATIK-01', 'LINTAS-BUDAYA']

/**
 * Skenario Eksperimen Paralinguistik & Komunikasi Lintas Budaya Terkontrol.
 * Setiap skenario memiliki 1 situasi/relasi yang sama dengan beberapa kondisi paralinguistik
 * (variant_condition) agar dosen dapat membandingkan efek emoji, tanda seru, dan CAPSLOCK.
 */
export const CONTROLLED_SCENARIOS = [
  {
    scenario_id: 'SCN-DOSEN-01',
    arena: 'controlled',
    interlocutor: 'Dosen Pembimbing',
    interlocutor_type: 'Hirarkis (Lebih Senior)',
    channel: 'DM / Chat Pribadi',
    goal: 'Menanyakan kepastian jadwal bimbingan',
    cultural_nuance: 'Konteks Tinggi • Formal Akademik',
    context_story:
      'Kamu mengirim pesan pengingat bimbingan skripsi, lalu dosen membalas singkat di sela kesibukan rapat.',
    variants: [
      {
        variant_condition: 'emoji_pray',
        stimulus_text: 'Baik, nanti saya kabari lagi ya jadwalnya 🙏',
        baseline_category_code: 1,
        educational_insight:
          'Emoji 🙏 berfungsi sebagai penanda kesantunan (mitigator) yang melembutkan pesan singkat dalam budaya konteks tinggi Indonesia, sehingga terasa ramah dan menghargai.',
      },
      {
        variant_condition: 'emoji_smile',
        stimulus_text: 'Baik, nanti saya kabari lagi ya jadwalnya 🙂',
        baseline_category_code: 2,
        educational_insight:
          'Bagi generasi muda, emoji 🙂 sering ditafsirkan ambigu atau dingin/pasif-agresif, sedangkan bagi generasi lebih senior umumnya bermakna senyum ramah biasa. Perbedaan lintas generasi ini sering memicu salah tafsir.',
      },
      {
        variant_condition: 'no_emoji',
        stimulus_text: 'Baik, nanti saya kabari lagi ya jadwalnya.',
        baseline_category_code: 2,
        educational_insight:
          'Tanpa emoji dan diakhiri titik, pesan singkat pada relasi formal-akademik cenderung terasa netral-efisien, namun sebagian mahasiswa bisa merasakannya sedikit kaku jika tidak terbiasa dengan gaya langsung.',
      },
    ],
    reply_options: [
      {
        id: 'opt_polite_defer',
        label: 'Sopan & Menghargai',
        text: 'Baik Pak/Bu, terima kasih banyak atas konfirmasinya. Saya siap menyesuaikan waktu Bapak/Ibu 🙏',
        perception: 'Sopan',
        category_code: 1,
      },
      {
        id: 'opt_brief_neutral',
        label: 'Singkat & Formal',
        text: 'Baik Pak/Bu, terima kasih infonya. Saya tunggu kabar selanjutnya.',
        perception: 'Sopan',
        category_code: 2,
      },
      {
        id: 'opt_pushy',
        label: 'Mendesak / Kurang Halus',
        text: 'Kira-kira kapan ya Pak/Bu? Soalnya deadline saya mepet banget nih.',
        perception: 'Tidak Sopan',
        category_code: 10,
      },
    ],
  },
  {
    scenario_id: 'SCN-GRUP-02',
    arena: 'controlled',
    interlocutor: 'Teman Seangkatan',
    interlocutor_type: 'Setara (Peer)',
    channel: 'Grup Diskusi Tugas',
    goal: 'Mengingatkan anggota yang belum mengumpulkan bagian presentasi',
    cultural_nuance: 'Kolektivis • Menjaga Muka (Face-Saving)',
    context_story:
      'H-3 jam sebelum presentasi kelompok, satu anggota baru mengirim slide yang masih belum lengkap di grup.',
    variants: [
      {
        variant_condition: 'emoji_sweat',
        stimulus_text: 'Boleh tolong dilengkapi bagian kesimpulannya ya, tinggal itu aja kok 😅',
        baseline_category_code: 2,
        educational_insight:
          'Emoji 😅 berfungsi sebagai peredam ketegangan (face-saving cue) agar koreksi di depan grup tidak terdengar menyalahkan, meski bagi sebagian orang bisa terasa sedikit canggung.',
      },
      {
        variant_condition: 'exclamation_triple',
        stimulus_text: 'Tolong dilengkapi bagian kesimpulannya ya, presentasi tinggal 3 jam lagi!!!',
        baseline_category_code: 7,
        educational_insight:
          'Pengulangan tanda seru (!!!) meningkatkan intensitas emosional dan urgensi. Di grup publik, hal ini mudah dipersepsikan sebagai teguran keras atau nada membentak meski niatnya hanya mengingatkan.',
      },
      {
        variant_condition: 'capslock',
        stimulus_text: 'TOLONG DILENGKAPI BAGIAN KESIMPULANNYA YA, PRESENTASI TINGGAL 3 JAM LAGI',
        baseline_category_code: 6,
        educational_insight:
          'Huruf kapital penuh (CAPSLOCK) pada konteks teguran hampir universal dibaca sebagai teriakan digital (digital shouting) yang berisiko mengancam muka (face-threatening) di ruang grup.',
      },
    ],
    reply_options: [
      {
        id: 'opt_collab',
        label: 'Kolaboratif & Solutif',
        text: 'Siap, makasih sudah diingatkan! Aku lengkapi kesimpulannya dalam 20 menit ya 🙏',
        perception: 'Sopan',
        category_code: 1,
      },
      {
        id: 'opt_defensive',
        label: 'Defensif / Emosional',
        text: 'Iya sabar dong, aku juga lagi ngerjain dari tadi kok.',
        perception: 'Tidak Sopan',
        category_code: 10,
      },
      {
        id: 'opt_sarcastic',
        label: 'Sarkastik Halus',
        text: 'Wah makasih banget pengingatnya, super membantu deh 🙂',
        perception: 'Tidak Sopan',
        category_code: 3,
      },
    ],
  },
  {
    scenario_id: 'SCN-ATASAN-03',
    arena: 'controlled',
    interlocutor: 'Atasan / Supervisor Magang',
    interlocutor_type: 'Hirarkis Profesional',
    channel: 'DM / Chat Kerja',
    goal: 'Menerima umpan balik revisi desain sebelum rapat klien',
    cultural_nuance: 'Profesional • Efisiensi vs Kehangatan',
    context_story:
      'Kamu mengirim draf poster kampanye ke supervisor magang dan menerima balasan terkait beberapa bagian yang perlu diubah.',
    variants: [
      {
        variant_condition: 'emoji_upside_down',
        stimulus_text: 'Menarik sih konsepnya, tapi kayaknya belum baca brief terbaru ya 🙃',
        baseline_category_code: 3,
        educational_insight:
          'Emoji 🙃 sering menandai ironi atau sarkasme halus. Ketika dipasangkan dengan kritik kerja, pesan bisa terasa menyindir dan menurunkan rasa aman psikologis lawan bicara.',
      },
      {
        variant_condition: 'no_emoji',
        stimulus_text: 'Konsepnya sudah baik, namun mohon sesuaikan kembali dengan brief terbaru.',
        baseline_category_code: 2,
        educational_insight:
          'Struktur apresiasi diikuti permintaan perbaikan secara lugas tanpa emoji berlebih merupakan contoh kesantunan negatif (negative politeness) yang jernih di dunia profesional.',
      },
      {
        variant_condition: 'emoji_pray',
        stimulus_text: 'Konsepnya sudah oke, boleh tolong disesuaikan sedikit dengan brief terbaru ya 🙏',
        baseline_category_code: 1,
        educational_insight:
          'Kombinasi pujian awal, kata "boleh tolong", dan emoji 🙏 menciptakan keseimbangan antara kejelasan instruksi dan kehangatan relasional.',
      },
    ],
    reply_options: [
      {
        id: 'opt_pro',
        label: 'Profesional & Terbuka',
        text: 'Mohon maaf atas kekeliruannya, Kak. Saya cek ulang brief terbaru dan segera kirim revisinya 🙏',
        perception: 'Sopan',
        category_code: 1,
      },
      {
        id: 'opt_clarify',
        label: 'Klarifikasi Sopan',
        text: 'Baik Kak, izin memastikan apakah bagian warna dan copywriting yang perlu disesuaikan?',
        perception: 'Sopan',
        category_code: 2,
      },
      {
        id: 'opt_annoyed',
        label: 'Tersinggung / Singkat Dingin',
        text: 'Ya sudah nanti saya ubah semua.',
        perception: 'Tidak Sopan',
        category_code: 10,
      },
    ],
  },
  {
    scenario_id: 'SCN-BUDAYA-04',
    arena: 'controlled',
    interlocutor: 'Kenalan Baru Lintas Budaya',
    interlocutor_type: 'Setara • Latar Budaya Berbeda',
    channel: 'Forum Publik / Komunitas',
    goal: 'Menanggapi perbedaan pendapat soal tradisi & gaya bicara langsung',
    cultural_nuance: 'Lintas Budaya (Direct vs Indirect Communication)',
    context_story:
      'Di forum kolaborasi mahasiswa antar-daerah, rekan dari latar budaya berkomunikasi langsung (low-context) mengomentari ide program kerjamu.',
    variants: [
      {
        variant_condition: 'no_emoji',
        stimulus_text: 'Menurut saya ide ini kurang realistis kalau anggarannya terbatas, sebaiknya diganti.',
        baseline_category_code: 2,
        educational_insight:
          'Dalam budaya komunikasi langsung (low-context), kritik lugas terhadap ide tidak berarti menyerang pribadi. Namun bagi penutur budaya konteks tinggi (high-context), kalimat tanpa basa-basi bisa terasa terlalu tajam.',
      },
      {
        variant_condition: 'emoji_sweat',
        stimulus_text: 'Maaf agak blak-blakan, tapi menurutku ide ini kurang realistis kalau budget terbatas 😅',
        baseline_category_code: 2,
        educational_insight:
          'Menambahkan penanda kesadaran diri ("maaf agak blak-blakan") dan emoji 😅 menjembatani perbedaan gaya komunikasi lintas budaya agar kritik tetap jujur namun lebih mudah diterima.',
      },
      {
        variant_condition: 'exclamation_triple',
        stimulus_text: 'Ide ini jelas tidak realistis dengan anggaran kita, sebaiknya langsung diganti aja!!!',
        baseline_category_code: 8,
        educational_insight:
          'Kata absolut ("jelas tidak realistis") ditambah tanda seru berulang (!!!) membuat kritik di forum publik terasa menyerang dan memperkecil ruang dialog lintas budaya.',
      },
    ],
    reply_options: [
      {
        id: 'opt_bridge',
        label: 'Menjembatani Dialog',
        text: 'Terima kasih masukannya yang lugas! Boleh bantu usulkan alternatif yang paling pas dengan anggaran kita?',
        perception: 'Sopan',
        category_code: 1,
      },
      {
        id: 'opt_indirect',
        label: 'Halus / Menjaga Harmoni',
        text: 'Izin menanggapi ya, mungkin nanti bisa kita diskusikan bareng bagian mana yang bisa disesuaikan.',
        perception: 'Sopan',
        category_code: 2,
      },
      {
        id: 'opt_provoke',
        label: 'Membalas Tajam',
        text: 'Kalau cuma mengkritik tanpa kasih solusi sih gampang ya.',
        perception: 'Tidak Sopan',
        category_code: 9,
      },
    ],
  },
  {
    scenario_id: 'SCN-FORUM-05',
    arena: 'controlled',
    interlocutor: 'Rekan Komunitas Kampus',
    interlocutor_type: 'Setara • Publik',
    channel: 'Forum Publik / Grup Besar',
    goal: 'Merespons antusiasme vs ketegasan saat pengumuman acara',
    cultural_nuance: 'Norma Digital • Interpretasi CAPSLOCK',
    context_story:
      'Panitia acara kampus mengumumkan pembukaan pendaftaran lomba di grup besar mahasiswa lintas fakultas.',
    variants: [
      {
        variant_condition: 'capslock',
        stimulus_text: 'KEREN BANGET ACARANYA, GAS DAFTAR SEKARANG JUGA GUYS!!!',
        baseline_category_code: 1,
        educational_insight:
          'Menariknya, CAPSLOCK dan tanda seru berulang tidak selalu berarti marah! Ketika dipasangkan dengan kata positif ("KEREN BANGET"), konteks pragmatik mengubahnya menjadi sinyal antusiasme dan dukungan.',
      },
      {
        variant_condition: 'capslock',
        stimulus_text: 'BACA DONG POSTERNYA BAIK-BAIK SEBELUM NANYA TERUS DI GRUP INI!!!',
        baseline_category_code: 6,
        educational_insight:
          'Pada tuturan direktif/larangan, CAPSLOCK + tanda seru berulang memperkuat kesan marah dan merendahkan penanya, padahal penanya mungkin hanya butuh klarifikasi cepat.',
      },
      {
        variant_condition: 'emoji_pray',
        stimulus_text: 'Teman-teman, detail jadwal dan syaratnya sudah tercantum lengkap di poster ya, silakan dicek 🙏',
        baseline_category_code: 1,
        educational_insight:
          'Menyampaikan arahan dengan sapaan inklusif ("Teman-teman") dan emoji 🙏 menjaga iklim forum tetap ramah meski sedang menertibkan pertanyaan berulang.',
      },
    ],
    reply_options: [
      {
        id: 'opt_warm',
        label: 'Ramah & Mendukung',
        text: 'Terima kasih banyak infonya panitia! Semangat terus persiapannya 🙏',
        perception: 'Sopan',
        category_code: 1,
      },
      {
        id: 'opt_polite_ask',
        label: 'Bertanya Sopan',
        text: 'Mohon maaf izin bertanya, untuk link pendaftarannya apakah sudah dibuka hari ini?',
        perception: 'Sopan',
        category_code: 2,
      },
      {
        id: 'opt_mock',
        label: 'Menyindir',
        text: 'Santai aja kali adminnya, baru ditanya gitu aja langsung ngegas.',
        perception: 'Tidak Sopan',
        category_code: 7,
      },
    ],
  },
]

const BACKEND_CONTEXT_POOL = [
  {
    interlocutor: 'Teman Seangkatan',
    interlocutor_type: 'Setara (Peer)',
    channel: 'Grup Diskusi',
    goal: 'Koordinasi tugas kelompok',
    cultural_nuance: 'Konteks Tinggi • Santai Kampus',
  },
  {
    interlocutor: 'Dosen / Staf Akademik',
    interlocutor_type: 'Hirarkis (Senior)',
    channel: 'DM / Chat Pribadi',
    goal: 'Konfirmasi jadwal & arahan',
    cultural_nuance: 'Formal Akademik • Lintas Generasi',
  },
  {
    interlocutor: 'Rekan Komunitas',
    interlocutor_type: 'Setara • Lintas Budaya',
    channel: 'Forum Publik',
    goal: 'Diskusi terbuka & umpan balik',
    cultural_nuance: 'Lintas Budaya • Direct vs Indirect',
  },
  {
    interlocutor: 'Atasan / Ketua Tim',
    interlocutor_type: 'Hirarkis Organisasi',
    channel: 'Grup Kerja',
    goal: 'Evaluasi progres & deadline',
    cultural_nuance: 'Profesional • Face-Saving',
  },
  {
    interlocutor: 'Kenalan Baru',
    interlocutor_type: 'Belum Akrab',
    channel: 'DM / Chat Pribadi',
    goal: 'Perkenalan & kolaborasi awal',
    cultural_nuance: 'Hati-hati • Sensitif Nada',
  },
]

export function detectVariantConditionFromText(text, categoryHint = 'emoji') {
  const raw = String(text || '')
  if (raw.includes('🙏')) return 'emoji_pray'
  if (raw.includes('😅')) return 'emoji_sweat'
  if (raw.includes('🙃')) return 'emoji_upside_down'
  if (raw.includes('🙂')) return 'emoji_smile'
  const letters = raw.replace(/[^a-zA-Z]/g, '')
  const upper = raw.replace(/[^A-Z]/g, '')
  if (letters.length >= 6 && upper.length / letters.length >= 0.6) return 'capslock'
  if (/!{2,}/.test(raw)) return 'exclamation_triple'
  if (categoryHint === 'capslock') return 'capslock'
  if (/[\u{1F300}-\u{1FAFF}]/u.test(raw)) return 'emoji_smile'
  return 'no_emoji'
}

export function buildEducationalFeedback({
  variantCondition,
  interlocutor,
  channel,
  userChoice,
  detectedCode,
  customInsight,
}) {
  if (customInsight) return customInsight

  const variantMeta = VARIANT_CONDITIONS[variantCondition]
  const catMeta = getCategoryMeta(detectedCode || (userChoice === 'Sopan' ? 1 : 3))

  if (variantCondition === 'capslock') {
    return `Pada kanal ${channel} bersama ${interlocutor}, penggunaan huruf kapital penuh (${variantMeta?.short || 'CAPSLOCK'}) sering meningkatkan persepsi ketegasan atau emosi tinggi—meski pada konteks pujian bisa bermakna antusias. Sistem memetakannya ke [${catMeta.code}] ${catMeta.category_name}.`
  }
  if (variantCondition === 'exclamation_triple') {
    return `Tanda seru berulang (!!!) mempertegas urgensi, namun pada relasi dengan ${interlocutor} di ${channel} dapat berisiko terbaca mendesak atau menegur. Terdeteksi pola [${catMeta.code}] ${catMeta.category_name}.`
  }
  if (variantCondition === 'emoji_pray') {
    return `Emoji 🙏 berperan sebagai penanda kesantunan dalam komunikasi digital Indonesia untuk melembutkan maksud pesan kepada ${interlocutor}. Persepsi Anda membantu memetakan konsensus pragmatik di ruang ${channel}.`
  }
  if (variantCondition === 'emoji_upside_down' || variantCondition === 'emoji_smile') {
    return `Emoji senyum datar/terbalik (${variantCondition === 'emoji_upside_down' ? '🙃' : '🙂'}) kerap memunculkan makna ganda antara ramah dan sindiran halus (sarkasme) tergantung kedekatan dengan ${interlocutor} serta latar generasi/budaya.`
  }
  return `Dalam konteks ${channel} bersama ${interlocutor}, tafsir kesantunan sangat dipengaruhi relasi sosial dan tanda paralinguistik. Respons Anda tercatat pada kategori [${catMeta.code}] ${catMeta.category_name} sebagai data perbandingan riset.`
}

/**
 * Memperkaya soal dari backend (/api/quest/start) agar memiliki metadata konteks,
 * kondisi paralinguistik, dan insight edukatif tanpa mengubah kontrak API backend.
 */
export function enrichBackendQuestion(question, index = 0) {
  const ctx = BACKEND_CONTEXT_POOL[index % BACKEND_CONTEXT_POOL.length]
  const variantCondition = detectVariantConditionFromText(question.question_text, question.category)
  const baselineCode =
    variantCondition === 'emoji_pray'
      ? 1
      : variantCondition === 'capslock'
        ? 6
        : variantCondition === 'exclamation_triple'
          ? 11
          : variantCondition === 'emoji_upside_down'
            ? 3
            : variantCondition === 'emoji_smile'
              ? 5
              : 2
  const expectedPerception = baselineCode === 1 || baselineCode === 2 ? 'Sopan' : 'Tidak Sopan'

  return {
    ...question,
    scenario_id: `DB-Q${question.id}`,
    target_category_code: baselineCode,
    expected_perception: expectedPerception,
    variant_condition: variantCondition,
    interlocutor: ctx.interlocutor,
    interlocutor_type: ctx.interlocutor_type,
    channel: ctx.channel,
    goal: ctx.goal,
    cultural_nuance: ctx.cultural_nuance,
    context_story: `Pesan diterima melalui ${ctx.channel} dari ${ctx.interlocutor} dalam rangka ${ctx.goal.toLowerCase()}.`,
    baseline_category_code: baselineCode,
    educational_insight: null,
    reply_options: DEFAULT_REPLY_OPTIONS_BY_PERCEPTION[expectedPerception],
  }
}

/**
 * Menghasilkan 5 ronde acak dari 33 skenario (11 kategori × 3 variasi).
 * Memprioritaskan minimal 3 soal dari kategori maskot yang BELUM TERBUKA
 * agar pemain selalu punya kesempatan membuka maskot baru tiap sesi.
 */
export function buildControlledQuestRounds(unlockedCodes = STARTER_UNLOCKED_CODES, count = 5) {
  const unlockedSet = new Set(unlockedCodes.map(Number))
  const shuffledPool = shuffleArray(MASCOT_QUESTION_POOL)

  const lockedCandidates = shuffledPool.filter((q) => !unlockedSet.has(q.target_category_code))
  const unlockedCandidates = shuffledPool.filter((q) => unlockedSet.has(q.target_category_code))

  const chosen = []
  const usedCategories = new Set()

  // Prioritaskan hingga 3 soal dari kategori maskot yang masih terkunci (kategori berbeda)
  const targetLockedCount = Math.min(3, count)
  for (const q of lockedCandidates) {
    if (chosen.length >= targetLockedCount) break
    if (!usedCategories.has(q.target_category_code)) {
      chosen.push(q)
      usedCategories.add(q.target_category_code)
    }
  }

  // Lengkapi sisa slot dengan kategori berbeda dari seluruh pool yang sudah diacak
  for (const q of shuffleArray([...unlockedCandidates, ...lockedCandidates])) {
    if (chosen.length >= count) break
    if (!usedCategories.has(q.target_category_code)) {
      chosen.push(q)
      usedCategories.add(q.target_category_code)
    }
  }

  // Fallback jika masih kurang
  for (const q of shuffledPool) {
    if (chosen.length >= count) break
    if (!chosen.some((item) => item.scenario_id === q.scenario_id)) {
      chosen.push(q)
    }
  }

  return shuffleArray(chosen).map((scn, idx) => ({
    id: 9000 + idx + 1,
    category: VARIANT_CONDITIONS[scn.variant_condition]?.group || 'controlled',
    question_text: scn.question_text,
    scenario_id: scn.scenario_id,
    target_category_code: scn.target_category_code,
    expected_perception: scn.expected_perception,
    variant_condition: scn.variant_condition,
    interlocutor: scn.interlocutor,
    interlocutor_type: scn.interlocutor_type || scn.interlocutor,
    channel: scn.channel,
    goal: scn.goal,
    cultural_nuance: scn.cultural_nuance,
    context_story: scn.context_story,
    baseline_category_code: scn.target_category_code,
    educational_insight: scn.educational_insight,
    reply_options: DEFAULT_REPLY_OPTIONS_BY_PERCEPTION[scn.expected_perception],
  }))
}

/**
 * Heuristik ringan sebagai fallback bila analisis teks bebas sedang offline.
 */
export function localHeuristicClassify(text, fallbackCode = 2) {
  const raw = String(text || '').trim()
  const lower = raw.toLowerCase()
  if (!raw) {
    const meta = getCategoryMeta(fallbackCode)
    return { category_code: meta.code, category_name: meta.category_name, confidence_score: 78 }
  }
  if (/terima kasih|makasih|mohon maaf|izin|🙏|semangat|terbantu/i.test(raw)) {
    return { category_code: 1, category_name: TAXONOMY_BY_CODE[1].category_name, confidence_score: 88 }
  }
  if (/wah hebat|pintar sekali|super membantu|🙃|keren banget sih/i.test(lower)) {
    return { category_code: 3, category_name: TAXONOMY_BY_CODE[3].category_name, confidence_score: 84 }
  }
  if (/bodoh|tolol|goblok|parah banget/i.test(lower)) {
    return { category_code: 4, category_name: TAXONOMY_BY_CODE[4].category_name, confidence_score: 86 }
  }
  if (/capek|sabar dong|ribet|males|kesel/i.test(lower)) {
    return { category_code: 10, category_name: TAXONOMY_BY_CODE[10].category_name, confidence_score: 82 }
  }
  const letters = raw.replace(/[^a-zA-Z]/g, '')
  const upper = raw.replace(/[^A-Z]/g, '')
  if (letters.length >= 6 && upper.length / letters.length >= 0.65) {
    return { category_code: 6, category_name: TAXONOMY_BY_CODE[6].category_name, confidence_score: 83 }
  }
  const meta = getCategoryMeta(fallbackCode)
  return { category_code: meta.code, category_name: meta.category_name, confidence_score: 79 }
}

// ==========================================
// TELEMETRY PERSISTENCE (localStorage)
// ==========================================

export function loadQuestTelemetry() {
  try {
    const raw = localStorage.getItem(QUEST_TELEMETRY_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function appendQuestTelemetryRecords(records) {
  if (!Array.isArray(records) || records.length === 0) return loadQuestTelemetry()
  const existing = loadQuestTelemetry()
  const merged = [...records, ...existing].slice(0, 2000)
  try {
    localStorage.setItem(QUEST_TELEMETRY_STORAGE_KEY, JSON.stringify(merged))
  } catch {
    // ignore quota error
  }
  return merged
}

export function clearQuestTelemetry() {
  try {
    localStorage.removeItem(QUEST_TELEMETRY_STORAGE_KEY)
  } catch {
    // ignore
  }
  return []
}

export function seedSampleQuestTelemetry() {
  const now = Date.now()
  const samples = [
    {
      id: `tel-sample-1-${now}`,
      timestamp: new Date(now - 3600_000 * 5).toISOString(),
      session_id: 'ses-ikom-a01',
      mode: 'riset',
      batch_code: 'IKOM-2026-A',
      arena: 'controlled',
      respondent_profile: { age_group: '20–24 tahun', cultural_background: 'Sunda', role: 'Mahasiswa' },
      scenario_id: 'SCN-DOSEN-01',
      interlocutor: 'Dosen Pembimbing',
      channel: 'DM / Chat Pribadi',
      goal: 'Menanyakan kepastian jadwal bimbingan',
      cultural_nuance: 'Konteks Tinggi • Formal Akademik',
      variant_condition: 'emoji_pray',
      input_mode: 'choice',
      selected_choice_or_input: 'Sopan',
      rationale_note: 'Emoji 🙏 terasa menghargai dan ramah meski balasannya singkat.',
      perception_label: 'Sopan',
      detected_category_code: 1,
      detected_category_name: 'Kesopanan positif',
      confidence_score: 94,
      response_time_ms: 4120,
      answer_changes: 0,
    },
    {
      id: `tel-sample-2-${now}`,
      timestamp: new Date(now - 3600_000 * 4).toISOString(),
      session_id: 'ses-ikom-a02',
      mode: 'riset',
      batch_code: 'IKOM-2026-A',
      arena: 'controlled',
      respondent_profile: { age_group: '20–24 tahun', cultural_background: 'Jawa', role: 'Mahasiswa' },
      scenario_id: 'SCN-DOSEN-01',
      interlocutor: 'Dosen Pembimbing',
      channel: 'DM / Chat Pribadi',
      goal: 'Menanyakan kepastian jadwal bimbingan',
      cultural_nuance: 'Konteks Tinggi • Formal Akademik',
      variant_condition: 'emoji_smile',
      input_mode: 'choice',
      selected_choice_or_input: 'Tidak Sopan',
      rationale_note: 'Emoji 🙂 terlihat agak dingin atau pasif-agresif menurut saya.',
      perception_label: 'Tidak Sopan',
      detected_category_code: 3,
      detected_category_name: 'Sarkastik',
      confidence_score: 81,
      response_time_ms: 6840,
      answer_changes: 1,
    },
    {
      id: `tel-sample-3-${now}`,
      timestamp: new Date(now - 3600_000 * 3).toISOString(),
      session_id: 'ses-ikom-a03',
      mode: 'riset',
      batch_code: 'IKOM-2026-A',
      arena: 'controlled',
      respondent_profile: { age_group: '20–24 tahun', cultural_background: 'Sumatra (Minang/Batak/Melayu)', role: 'Mahasiswa' },
      scenario_id: 'SCN-GRUP-02',
      interlocutor: 'Teman Seangkatan',
      channel: 'Grup Diskusi Tugas',
      goal: 'Mengingatkan anggota yang belum mengumpulkan bagian presentasi',
      cultural_nuance: 'Kolektivis • Menjaga Muka (Face-Saving)',
      variant_condition: 'exclamation_triple',
      input_mode: 'free_text',
      selected_choice_or_input: 'Siap, aku segera lengkapi kesimpulannya sekarang ya, maaf bikin nunggu.',
      rationale_note: 'Tanda seru tiga kali terasa mendesak di grup, jadi saya balas menenangkan.',
      perception_label: 'Tidak Sopan',
      detected_category_code: 7,
      detected_category_name: 'Teguran',
      confidence_score: 89,
      response_time_ms: 9350,
      answer_changes: 1,
    },
    {
      id: `tel-sample-4-${now}`,
      timestamp: new Date(now - 3600_000 * 2).toISOString(),
      session_id: 'ses-ikom-b01',
      mode: 'riset',
      batch_code: 'IKOM-2026-B',
      arena: 'controlled',
      respondent_profile: { age_group: '25–34 tahun', cultural_background: 'Betawi / Jabodetabek', role: 'Profesional / Pekerja' },
      scenario_id: 'SCN-GRUP-02',
      interlocutor: 'Teman Seangkatan',
      channel: 'Grup Diskusi Tugas',
      goal: 'Mengingatkan anggota yang belum mengumpulkan bagian presentasi',
      cultural_nuance: 'Kolektivis • Menjaga Muka (Face-Saving)',
      variant_condition: 'capslock',
      input_mode: 'choice',
      selected_choice_or_input: 'Tidak Sopan',
      rationale_note: 'CAPSLOCK penuh di grup terasa seperti membentak di depan orang banyak.',
      perception_label: 'Tidak Sopan',
      detected_category_code: 6,
      detected_category_name: 'Memarahi',
      confidence_score: 92,
      response_time_ms: 3480,
      answer_changes: 0,
    },
    {
      id: `tel-sample-5-${now}`,
      timestamp: new Date(now - 3600_000).toISOString(),
      session_id: 'ses-ikom-b02',
      mode: 'riset',
      batch_code: 'IKOM-2026-B',
      arena: 'controlled',
      respondent_profile: { age_group: '20–24 tahun', cultural_background: 'Jawa', role: 'Mahasiswa' },
      scenario_id: 'SCN-BUDAYA-04',
      interlocutor: 'Kenalan Baru Lintas Budaya',
      channel: 'Forum Publik / Komunitas',
      goal: 'Menanggapi perbedaan pendapat soal tradisi & gaya bicara langsung',
      cultural_nuance: 'Lintas Budaya (Direct vs Indirect Communication)',
      variant_condition: 'emoji_sweat',
      input_mode: 'choice',
      selected_choice_or_input: 'Sopan',
      rationale_note: 'Ada permintaan maaf di awal dan emoji 😅 jadi tetap terasa santun.',
      perception_label: 'Sopan',
      detected_category_code: 2,
      detected_category_name: 'Kesopanan negatif',
      confidence_score: 87,
      response_time_ms: 5210,
      answer_changes: 2,
    },
    {
      id: `tel-sample-6-${now}`,
      timestamp: new Date(now - 1800_000).toISOString(),
      session_id: 'ses-bebas-01',
      mode: 'bebas',
      batch_code: 'BEBAS',
      arena: 'controlled',
      respondent_profile: { age_group: '< 20 tahun', cultural_background: 'Sunda', role: 'Mahasiswa' },
      scenario_id: 'SCN-ATASAN-03',
      interlocutor: 'Atasan / Supervisor Magang',
      channel: 'DM / Chat Kerja',
      goal: 'Menerima umpan balik revisi desain sebelum rapat klien',
      cultural_nuance: 'Profesional • Efisiensi vs Kehangatan',
      variant_condition: 'no_emoji',
      input_mode: 'choice',
      selected_choice_or_input: 'Sopan',
      rationale_note: 'Lugas dan sopan untuk konteks kerja profesional.',
      perception_label: 'Sopan',
      detected_category_code: 2,
      detected_category_name: 'Kesopanan negatif',
      confidence_score: 90,
      response_time_ms: 4670,
      answer_changes: 0,
    },
  ]
  return appendQuestTelemetryRecords(samples)
}

// ==========================================
// SPSS-READY CSV EXPORTERS (Anti-CSV Injection)
// ==========================================

function sanitizeCsvCell(val) {
  let str = String(val ?? '')
  // Prevent CSV Formula Injection (=, +, -, @)
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`
  }
  return `"${str.replace(/"/g, '""')}"`
}

function triggerCsvDownload(filename, headers, rows) {
  const csvContent =
    '\uFEFF' + [headers.map(sanitizeCsvCell).join(','), ...rows.map((r) => r.map(sanitizeCsvCell).join(','))].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportQuestRawCsv(records, batchLabel = 'semua') {
  if (!records?.length) return
  const headers = [
    'record_id',
    'timestamp',
    'session_id',
    'mode',
    'mode_code',
    'batch_code',
    'arena',
    'age_group',
    'cultural_background',
    'respondent_role',
    'scenario_id',
    'interlocutor',
    'channel',
    'goal',
    'cultural_nuance',
    'variant_condition',
    'variant_code',
    'input_mode',
    'selected_choice_or_input',
    'rationale_note',
    'perception_label',
    'perception_code',
    'detected_category_code',
    'detected_category_name',
    'main_category_code',
    'confidence_score',
    'response_time_ms',
    'answer_changes',
  ]

  const rows = records.map((r) => {
    const variantMeta = VARIANT_CONDITIONS[r.variant_condition] || { code: 0 }
    const catCode = Number(r.detected_category_code) || 0
    const mainCatCode = catCode === 1 || catCode === 2 ? 1 : 2
    const perceptionCode = r.perception_label === 'Sopan' ? 1 : 2
    return [
      r.id,
      r.timestamp,
      r.session_id,
      r.mode || 'bebas',
      r.mode === 'riset' ? 1 : 2,
      r.batch_code || 'BEBAS',
      r.arena || 'controlled',
      r.respondent_profile?.age_group || '',
      r.respondent_profile?.cultural_background || '',
      r.respondent_profile?.role || '',
      r.scenario_id,
      r.interlocutor || '',
      r.channel || '',
      r.goal || '',
      r.cultural_nuance || '',
      r.variant_condition || '',
      variantMeta.code,
      r.input_mode || 'choice',
      r.selected_choice_or_input || '',
      r.rationale_note || '',
      r.perception_label || '',
      perceptionCode,
      catCode,
      r.detected_category_name || getCategoryMeta(catCode).category_name,
      mainCatCode,
      r.confidence_score ?? '',
      r.response_time_ms ?? 0,
      r.answer_changes ?? 0,
    ]
  })

  const safeBatch = String(batchLabel || 'semua').toLowerCase().replace(/[^a-z0-9]+/g, '-')
  triggerCsvDownload(`asik-quest-raw-spss-${safeBatch}.csv`, headers, rows)
}

export function exportQuestSummaryCsv(records, batchLabel = 'semua') {
  if (!records?.length) return
  const groups = new Map()
  for (const r of records) {
    const key = `${r.batch_code || 'BEBAS'}__${r.variant_condition || 'unknown'}`
    if (!groups.has(key)) {
      groups.set(key, {
        batch_code: r.batch_code || 'BEBAS',
        variant_condition: r.variant_condition || 'unknown',
        items: [],
      })
    }
    groups.get(key).items.push(r)
  }

  const headers = [
    'batch_code',
    'variant_condition',
    'variant_label',
    'variant_code',
    'total_trials_n',
    'unique_sessions',
    'sopan_count',
    'sopan_percent',
    'tidak_sopan_count',
    'tidak_sopan_percent',
    'mean_response_time_ms',
    'mean_answer_changes',
    'mean_confidence_score',
  ]

  const rows = Array.from(groups.values()).map((g) => {
    const n = g.items.length
    const uniqueSessions = new Set(g.items.map((i) => i.session_id)).size
    const sopanCount = g.items.filter((i) => i.perception_label === 'Sopan').length
    const tidakSopanCount = n - sopanCount
    const meanRt = Math.round(g.items.reduce((s, i) => s + (Number(i.response_time_ms) || 0), 0) / n)
    const meanChanges = Number(
      (g.items.reduce((s, i) => s + (Number(i.answer_changes) || 0), 0) / n).toFixed(2),
    )
    const meanConf = Number(
      (g.items.reduce((s, i) => s + (Number(i.confidence_score) || 0), 0) / n).toFixed(1),
    )
    const vMeta = VARIANT_CONDITIONS[g.variant_condition] || { code: 0, label: g.variant_condition }
    return [
      g.batch_code,
      g.variant_condition,
      vMeta.label,
      vMeta.code,
      n,
      uniqueSessions,
      sopanCount,
      Number(((sopanCount / n) * 100).toFixed(1)),
      tidakSopanCount,
      Number(((tidakSopanCount / n) * 100).toFixed(1)),
      meanRt,
      meanChanges,
      meanConf,
    ]
  })

  const safeBatch = String(batchLabel || 'semua').toLowerCase().replace(/[^a-z0-9]+/g, '-')
  triggerCsvDownload(`asik-quest-rekap-paralinguistik-${safeBatch}.csv`, headers, rows)
}
