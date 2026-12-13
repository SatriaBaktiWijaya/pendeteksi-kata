# DESIGN.md — Sistem Desain `ASIK!` (Ruang Santun, Telkom University)

Dokumen ini menjadi rujukan resmi arah visual, tipografi, palet warna, komponen, dan batas kualitas (*craft-floor*) untuk seluruh antarmuka **ASIK! — Arena Simulasi Interaksi & Komunikasi**.

---

## 1. Identitas & Arah Visual

- **Dunia Visual:** **Light-First Geometris Bauhaus** yang cerah, ramah, edukatif, dan modern (terinspirasi estetika *flat-vector* ubin segitiga & kapsul warna solid).
- **Mode Default:** **Light Mode** (`#F7FCFF` *Ice White* + `#FFFFFF` kartu bersih + teks `#1A2347` *Deep Navy*).
- **Mode Sekunder:** **Deep Navy Dark Mode** (`#141B38` kanvas + `#1C254A` kartu + `#F7FCFF` teks), menjaga nuansa hangat & kohesif tanpa kembali ke hitam pekat/neon cyberpunk lama.

---

## 2. Palet Warna Resmi

### Permukaan & Teks
| Peran | Light Mode (Default) | Dark Mode (Deep Navy) | CSS Variable |
| :--- | :---: | :---: | :--- |
| **Canvas Utama** | `#F7FCFF` | `#141B38` | `--bg-canvas` |
| **Kartu / Panel** | `#FFFFFF` | `#1C254A` | `--bg-card` |
| **Permukaan Sekunder** | `#EEF6FB` | `#232E59` | `--bg-subtle` |
| **Garis Batas (Border)** | `#D6E5F2` | `rgba(255, 255, 255, 0.13)` | `--border-hairline` |
| **Teks Utama (Ink)** | `#1A2347` | `#F7FCFF` | `--text-ink` |
| **Teks Pendukung (Muted)** | `#4B587C` | `#B8C5E6` | `--text-muted` |

### Aksen Geometris & Semantik
| Warna | Hex | Penggunaan Resmi |
| :--- | :---: | :--- |
| **Brand Cobalt** | `#3B5BFF` | Tombol CTA utama, status aktif, tautan utama, *focus ring* |
| **Brand Periwinkle** | `#6F6EFF` | Ubin geometris sekunder, sorotan hover halus |
| **Brand Mint Aqua** | `#1CE3C8` *(teks Light: `#0B7A6C`)* | Kategori *Kesopanan*, status berhasil/aktif, elemen logo |
| **Brand Sky** | `#7DD3FC` *(teks Light: `#0369A1`)* | Ubin geometris & aksen informatif ringan |
| **Brand Lilac Pink** | `#F3A8F2` *(teks Light: `#A21CAF`)* | Aksen dekoratif geometris, tanda seru `!` logo, chip sorotan |
| **Semantic Rose** | `#E11D48` *(Dark: `#FB7185`)* | Kategori *Ketidaksopanan*, peringatan, pesan kesalahan |
| **Semantic Amber** | `#D97706` *(Dark: `#FBBF24`)* | Status sedang memeriksa / perhatian (*Sarkastik* & *Teguran*) |

> **Larangan Warna:** Dilarang menggunakan kembali hex neon cyberpunk lama (`#00F0FF`, `#7C3AED`, `#00FFA3`, `#030712`, `#0B1120`) atau teks gradasi pelangi.

---

## 3. Sistem Tipografi (`100% Self-Hosted Allo`)

- **Typeface Tunggal (*Single Workhorse*):** **`Allo`** (`frontend/public/fonts/AlloVariable-100to800-Round66.woff2`, lisensi SIL OFL, bobot `100–800`, tanpa panggilan Google Fonts eksternal).
- **Angka & Tabel:** Semua metrik KPI, kode kategori `01–11`, waktu respons, dan tabel Chi-Square/SPSS memakai `.allo-tnum` (`font-feature-settings: "tnum" 1; font-variant-numeric: tabular-nums;`).
- **4 Ukuran Tetap + 2 Skala Fluid (`0` micro-jump ≤ 3px):**
  1. `12px` (`text-xs`): label, metadata, badge, header tabel.
  2. `16px` (`text-base`): teks paragraf, input, tombol, isi kartu (`max-width: 65ch`, `text-wrap: pretty`).
  3. `24px` (`text-2xl`): judul kartu, angka KPI, subjudul.
  4. `36px` (`text-4xl`): judul bagian besar.
  5. `.type-heading`: `clamp(2rem, 1.5rem + 1.8vw, 3rem)` (judul section).
  6. `.type-display`: `clamp(2.75rem, 1.8rem + 3.8vw, 4.75rem)` (judul Hero).
- **Aturan Judul:** Maksimal **1–5 kata**, `text-wrap: balance`, pindahkan detail ke paragraf pendukung di bawahnya.

---

## 4. Motif Geometris & Craft-Floor

- **Motif Bauhaus:** Grid ubin segitiga siku-siku & kapsul datar (seperti pada `HeroGeometricScene.jsx` dan `AsikLogo.tsx`) dengan warna datar tanpa bayangan neon.
- **Elevasi & Radius:** Kartu menggunakan `rounded-2xl` (`16px` maksimal) atau `rounded-xl` (`12px`), batas `1px` bersih dengan bayangan terarah halus (tanpa `rounded-3xl`, tanpa *side-stripe bar*, tanpa *zero-offset glow halo*, tanpa `feTurbulence` noise, tanpa *dot-grid* dekoratif).
- **Aksesibilitas & Gerakan:** Kontras teks minimal WCAG AA (`>= 4.5:1`), target sentuh minimal `40–44px`, `:focus-visible` ring Cobalt `#3B5BFF`, tautan *skip-to-content*, navigasi tablet aman (`hidden md:flex`), serta semua animasi memakai transform GPU (`transform`/`opacity`) dan mematuhi `prefers-reduced-motion`.

---

## 5. Sistem Karakter Reaktif **Geo-Squad** (`GeoSquadAvatar.jsx`)

ASIK! menggunakan **11 maskot unik, satu untuk setiap kategori resmi** (`frontend/src/components/GeoSquadAvatar.jsx`): *flat-vector* Bauhaus tanpa gradasi/outline berat, mata & mulut tinta Deep Navy (`#1A2347`), serta partikel emosi mikro yang mematuhi `prefers-reduced-motion`:

| Kode | Maskot | Siluet & Warna | Ekspresi Khas |
| :---: | :--- | :--- | :--- |
| 01 | **Sapa** | Kapsul — Mint `#1CE3C8` | `happy`: senyum lebar |
| 02 | **Rama** | Awan — Sky `#7DD3FC` | `calm`: senyum gigi kelinci |
| 03 | **Sindi** | Segitiga — Cobalt `#3B5BFF` | `sarcastic`: mata setengah terpejam |
| 04 | **Cemo** | Berlian — Rose `#F43F5E` | `sneer`: seringai bertaring |
| 05 | **Roni** | Slab miring — Periwinkle `#6F6EFF` | `eyeroll`: bola mata berputar ke atas |
| 06 | **Bara** | Bintang-blob — Merah `#EF4444` | `shout`: mulut terbuka lebar |
| 07 | **Tegu** | Blok persegi — Amber `#FBBF24` | `stern`: alis lurus tegas |
| 08 | **Ceci** | Trapesium — Magenta `#C026D3` | `harsh`: mata menyipit, mulut bergelombang |
| 09 | **Pantik** | Api — Oranye `#F97316` | `taunt`: menjulurkan lidah |
| 10 | **Sambat** | Tetesan — Violet `#A855F7` | `sad`: air mata jatuh |
| 11 | **Gema** | Blob tiga bukit — Pink `#EC4899` | `dizzy`: mata spiral berputar |

- **Dua Mode Penggunaan:** Otomatis mengikuti `categoryCode` 1–11 (`HeroGeometricScene`, `LiveDemoWidget`, `TaxonomyExplorer`, `ResultCard`) atau mengunci maskot pilihan pemain di `QuestPage` Step 1 sementara ekspresi wajahnya berubah dinamis sepanjang 5 ronde.
