const rawApiUrl = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '')
// Default relative path ('') agar semua request API lewat 1 origin (Vite proxy / Nginx / Cloudflare Tunnel)
export const API_BASE_URL = rawApiUrl

export const TAXONOMY_11 = [
  { code: 1, main_category: 'Kesopanan', category_name: 'Kesopanan positif', color: '#00FFA3' },
  { code: 2, main_category: 'Kesopanan', category_name: 'Kesopanan negatif', color: '#00F0FF' },
  { code: 3, main_category: 'Ketidaksopanan', category_name: 'Sarkastik', color: '#FFB800' },
  { code: 4, main_category: 'Ketidaksopanan', category_name: 'Menghina', color: '#FF2A6D' },
  { code: 5, main_category: 'Ketidaksopanan', category_name: 'Ironi', color: '#F97316' },
  { code: 6, main_category: 'Ketidaksopanan', category_name: 'Memarahi', color: '#EF4444' },
  { code: 7, main_category: 'Ketidaksopanan', category_name: 'Teguran', color: '#EAB308' },
  { code: 8, main_category: 'Ketidaksopanan', category_name: 'Kritik berlebihan', color: '#FB7185' },
  { code: 9, main_category: 'Ketidaksopanan', category_name: 'Provokatif', color: '#F43F5E' },
  { code: 10, main_category: 'Ketidaksopanan', category_name: 'Keluhan/emosional', color: '#A855F7' },
  { code: 11, main_category: 'Ketidaksopanan', category_name: 'Bahasa berulang', color: '#EC4899' },
]

export const TAXONOMY_BY_CODE = Object.fromEntries(
  TAXONOMY_11.map((item) => [item.code, item]),
)

export const QUICK_SAMPLES = {
  kesopananPositif:
    'Terima kasih banyak atas penjelasannya, sangat membantu tim kami memahami materi penelitian ini!',
  kesopananNegatif:
    'Mohon maaf sebelumnya, izin menyampaikan masukan terkait jadwal pengumpulan laporan agar lebih efektif.',
  sarkastik:
    'Wah, keren banget pelayanannya, nunggu 2 jam doang tapi petugasnya malah santai main HP.',
  keluhanEmosional:
    'Capek banget nunggu dari pagi tidak ada kepastian sama sekali, benar-benar kecewa berat!',
  fiveRandom: [
    'Terima kasih banyak atas penjelasannya, semangat terus ya tim!',
    'Mohon maaf sebelumnya, izin menyampaikan bahwa data tabel 2 perlu diperiksa ulang.',
    'Wah pintar sekali ya, baru datang pas rapat sudah selesai.',
    'Capek banget nunggu antrean dari pagi gak beres-beres, kecewa berat!',
    'WOY WOY WOY BACA DONG PENGUMUMANNYA PARAHHHH!!!',
  ].join('\n'),
}

export function getCategoryMeta(code) {
  return (
    TAXONOMY_BY_CODE[Number(code)] || {
      code: Number(code) || 0,
      main_category: 'Ketidaksopanan',
      category_name: 'Tidak Diketahui',
      color: '#94A3B8',
    }
  )
}

export function getIntensityLevel(percent) {
  if (percent >= 25) {
    return { label: 'Tinggi', color: '#FF2A6D' }
  }
  if (percent >= 10) {
    return { label: 'Sedang', color: '#FFB800' }
  }
  return { label: 'Rendah', color: '#00F0FF' }
}

export function computeKeywordFrequencies(results) {
  const counts = new Map()
  for (const item of results) {
    const keywords = item.detected_keywords || []
    for (const raw of keywords) {
      const kw = String(raw || '').trim().toLowerCase()
      if (!kw) continue
      counts.set(kw, (counts.get(kw) || 0) + 1)
    }
  }

  const totalHits = Array.from(counts.values()).reduce((sum, n) => sum + n, 0)
  return Array.from(counts.entries())
    .map(([keyword, n]) => ({
      keyword,
      n,
      f: totalHits > 0 ? Number(((n / totalHits) * 100).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.n - a.n || a.keyword.localeCompare(b.keyword))
}

export function exportClientCsvFallback(projectName, results) {
  if (!results.length) return
  const headers = [
    'result_id',
    'original_text',
    'main_category_code',
    'main_category',
    'category_code',
    'category_name',
    'detection_source',
    'detected_keywords',
    'confidence_score',
    'reasoning',
    'is_manually_edited',
    'researcher_note',
  ]

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`

  const rows = results.map((r) =>
    [
      r.id,
      r.original_text,
      r.main_category === 'Kesopanan' ? 1 : 2,
      r.main_category,
      r.category_code,
      r.category_name,
      r.detection_source,
      (r.detected_keywords || []).join('; '),
      r.confidence_score,
      r.reasoning,
      r.is_manually_edited ? 1 : 0,
      r.researcher_note || '',
    ]
      .map(escapeCsv)
      .join(','),
  )

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const safeName = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'dataset'
  link.href = url
  link.setAttribute('download', `asik-${safeName}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
