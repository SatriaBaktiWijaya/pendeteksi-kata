export const TAXONOMY = [
  {
    level: 'Level 1',
    title: 'Klasifikasi Utama',
    subtitle: 'Matriks Sentimen × Kesantunan Bahasa Indonesia',
    items: [
      { label: 'Sopan Positif', tone: 'positive', note: 'Dukungan, apresiasi, atau pujian yang disampaikan secara santun.' },
      { label: 'Sopan Negatif', tone: 'warning', note: 'Kritik halus, eufemisme, atau penolakan dengan diksi tetap sopan.' },
      { label: 'Tidak Sopan Positif', tone: 'accent', note: 'Pujian/dukungan dengan bahasa kasar, slang akrab, atau umpatan positif.' },
      { label: 'Tidak Sopan Negatif', tone: 'danger', note: 'Serangan, makian, atau penolakan dengan diksi kasar/agresif.' },
      { label: 'Sopan Netral', tone: 'neutral', note: 'Pernyataan informatif atau pertanyaan formal tanpa muatan emosi kuat.' },
      { label: 'Santai/Kasar Netral', tone: 'neutral', note: 'Bahasa informal/slang percakapan harian yang tetap bermakna netral.' },
      { label: 'Campuran (Mixed)', tone: 'mixed', note: 'Mengandung unsur positif dan negatif sekaligus dalam satu ujaran.' },
    ],
  },
  {
    level: 'Level 2',
    title: 'Gaya Bahasa & Nuansa Pragmatik',
    subtitle: 'Deteksi maksud tersirat di balik struktur kalimat',
    items: [
      { label: 'Apresiasi Tulus', tone: 'positive' },
      { label: 'Kritik Halus (Eufemisme)', tone: 'warning' },
      { label: 'Sarkasme', tone: 'danger' },
      { label: 'Ironi', tone: 'warning' },
      { label: 'Pasif-Agresif', tone: 'warning' },
      { label: 'Backhanded Compliment', tone: 'mixed' },
      { label: 'Sinisme', tone: 'danger' },
      { label: 'Penolakan Halus', tone: 'neutral' },
    ],
  },
  {
    level: 'Level 3',
    title: 'Indikator Risiko (Opsional)',
    subtitle: 'Penanda eskalasi untuk moderasi dan riset komunikasi krisis',
    items: [
      { label: 'Ujaran Kebencian (Hate Speech)', tone: 'danger' },
      { label: 'Cyberbullying', tone: 'danger' },
      { label: 'Provokasi', tone: 'warning' },
    ],
  },
]

export const CORE_FEATURES = [
  {
    id: 'single-xai',
    title: 'Single Analyzer + Explainable AI (XAI)',
    status: 'Target Fase 1–2',
    description:
      'Deteksi instan teks satuan lengkap dengan confidence score, highlight frasa pemicu, dan alasan logis klasifikasi.',
  },
  {
    id: 'batch-csv',
    title: 'Batch Processing (CSV / XLSX)',
    status: 'Target Fase 2',
    description:
      'Upload ratusan hingga ribuan komentar hasil scraping, mapping kolom otomatis, dan pemrosesan latar belakang dengan progress bar.',
  },
  {
    id: 'dashboard',
    title: 'Dashboard Analitik Riset',
    status: 'Target Fase 2',
    description:
      'Visualisasi Matriks 2×2 interaktif, grafik distribusi gaya bahasa, word cloud per kategori, serta tren sentimen berbasis waktu.',
  },
  {
    id: 'hitl',
    title: 'Human-in-the-Loop (Validasi Manual)',
    status: 'Target Fase 3',
    description:
      'Peneliti dapat mengoreksi label AI secara manual pada tabel data, lalu sistem menghitung metrik kesesuaian AI vs manusia.',
  },
  {
    id: 'workspace-export',
    title: 'Project Workspace & Export Riset',
    status: 'Target Fase 3',
    description:
      'Pengelompokan data per judul penelitian, export .csv/.xlsx berkode numerik siap olah ke SPSS/R, serta ringkasan .pdf.',
  },
]

export const ROADMAP = [
  {
    phase: 'Fase 1',
    title: 'API Backend & Engine Deteksi Konteks',
    focus: 'Python FastAPI (/analyze) + Structured JSON LLM',
    deliverables: [
      'Endpoint /analyze dengan skema JSON terstruktur 3 level',
      'Pengujian akurasi kasus pragmatik (Sopan Negatif & Tidak Sopan Positif)',
      'Validasi format output Explainable AI (frasa pemicu + penalaran)',
    ],
  },
  {
    phase: 'Fase 2',
    title: 'Antarmuka Frontend & Analitik',
    focus: 'React + Vite + Tailwind CSS',
    deliverables: [
      'Halaman Single Analyzer interaktif dengan highlight frasa pemicu',
      'Fitur Batch Upload CSV/XLSX beserta pemetaan kolom otomatis',
      'Dashboard analitik: Matriks 2×2, distribusi gaya bahasa, dan tren waktu',
    ],
  },
  {
    phase: 'Fase 3',
    title: 'Integrasi Database & Alur Riset Lengkap',
    focus: 'PostgreSQL / MySQL + Export SPSS/R & PDF',
    deliverables: [
      'Manajemen Project Workspace per topik/judul riset',
      'Validasi manual (Human-in-the-Loop) & metrik akurasi AI vs peneliti',
      'Export dataset berkode numerik (.csv/.xlsx) dan laporan ringkas (.pdf)',
    ],
  },
]

export const SAMPLE_ANALYSES = [
  {
    id: 'sopan-negatif',
    label: 'Contoh: Sopan Negatif',
    text: 'Terima kasih atas respons cepatnya, tapi mohon maaf menurut saya penjelasannya masih belum menjawab inti keluhan kami sama sekali.',
    triggerPhrase: 'masih belum menjawab inti keluhan kami sama sekali',
    level1: 'Sopan Negatif',
    level2: 'Kritik Halus (Eufemisme)',
    level3: 'Tidak Terdeteksi',
    confidence: 0.93,
    reasoning:
      'Pembuka memakai penanda kesantunan ("Terima kasih", "mohon maaf"), tetapi muatan inti kalimat menyampaikan ketidakpuasan eksplisit terhadap kualitas jawaban.',
  },
  {
    id: 'tidak-sopan-positif',
    label: 'Contoh: Tidak Sopan Positif',
    text: 'Gila sih, campaign iklan terbaru mereka keren banget anjir, beneran bikin merinding pas nonton!',
    triggerPhrase: 'keren banget anjir, beneran bikin merinding',
    level1: 'Tidak Sopan Positif',
    level2: 'Apresiasi Tulus',
    level3: 'Tidak Terdeteksi',
    confidence: 0.91,
    reasoning:
      'Menggunakan diksi informal/kasar ("gila", "anjir") sebagai penguat ekspresi kekaguman. Secara pragmatik, niat penutur sepenuhnya positif.',
  },
  {
    id: 'sarkasme',
    label: 'Contoh: Sarkasme',
    text: 'Hebat banget pelayanannya, baru nunggu tiga jam sudah disuruh pulang karena sistemnya error lagi.',
    triggerPhrase: 'Hebat banget pelayanannya, baru nunggu tiga jam',
    level1: 'Sopan Negatif',
    level2: 'Sarkasme',
    level3: 'Tidak Terdeteksi',
    confidence: 0.89,
    reasoning:
      'Pujian di awal ("Hebat banget") berkontradiksi dengan fakta layanan buruk di klausa berikutnya ("nunggu tiga jam", "sistemnya error lagi").',
  },
]
