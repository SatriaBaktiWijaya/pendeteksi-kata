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

- **Hybrid Full-Body Geo-Squad & Studio Shop:** Pada tampilan potret awal (Hero, Lobby koleksi 11 maskot, Kartu Wrapped `STEP 03`), 11 maskot **Geo-Squad** (`GeoSquadAvatar.jsx`) tampil bersih dalam siluet Bauhaus ikonik lengkap dengan animasi hover `popOutMode`/`popOutActive`. Saat masuk ke mode *full-body* (**`GeoSquadFullBody.jsx`** di **Geo-Squad Shop Studio** & **5 Ronde `STEP 02`**), kepala & wajah asli Geo-Squad dipadukan dengan **badan 2.5D humanoid berwarna sesuai warna khas masing-masing maskot** (misal Bara = badan merah, Gema = pink, Sapa = mint) sehingga seluruh **6 kategori kosmetik** (*Aura, Baju & Jas berlengan penuh, Celana & Rok, Kepala, Kacamata, Sepatu chunky*) menempel utuh dan proporsional.

---

## 6. Komponen Visual Khas & Guardrail Anti-Blur Firefox

- **Hero Section (`LandingPage.jsx`):**
  - **Multi-Color Geo-Squad Spectrum Mesh:** 6 orb spektrum 11 maskot disusun melengkung lembut (**U-Shape / Soft Arch**) dengan *elliptical radial sanctuary* di tengah-atas agar Headline, Subjudul, CTA, dan baris stat `11 Kode • 84,7% • χ² Ready` selalu kontras tinggi di zoom 100%–120% (Light & Dark Mode), plus *seamless bottom fade-out* ke pita *marquee*.
  - **Top Pill Badge Dinamis:** 3 mini-avatar bertumpuk (`-space-x-1.5`) tersinkron otomatis ke `activeHeroIdx` (Slot 1 `z-30` maskot aktif dengan *accent ring*, Slot 2 `z-20` `+1`, Slot 3 `z-10` `+2`) menggunakan transisi 2D cepat tanpa *layout shift*.
- **STEP 03 Collectible Wrapped Card (`QuestPersonaCard.jsx`) & Celebratory Stage (`WrappedStageBackdrop.jsx`):**
  - **Kartu Asimetris (`max-w-[396px]`):** Sudut kiri-atas melengkung besar (`rounded-tl-[116px]`) + 3 sudut `rounded-3xl`, terbagi menjadi 78% *main body* (gradasi radial warna maskot dominan `primary`/`deep`, avatar lingkaran putih interaktif 2D + `popOutActive`, judul persona bold, statistik 3 kolom `AKURASI` / `STREAK` / `TERBUKA`, mini-pill maskot baru terbuka) dan 22% *vertical brushed-silver metallic spine* berbatas **S-curve SVG murni** dengan teks vertikal `writing-mode: vertical-rl` (`2026 WRAPPED`, `PERSONA KOMUNIKASIMU`, kode batch).
  - **Ekspor PNG (`html-to-image`):** Seluruh elemen dekoratif hover/foil diberi `data-export-ignore="true"` dan state hover di-reset otomatis saat `Simpan Kartu (PNG)` dipicu.
  - **Backdrop Stage (`WrappedStageBackdrop.jsx`):** Layer penuh `fixed inset-0 z-0` dengan palet harmonis 3-warna adaptif per maskot (`01`–`11`), 3 pita gelombang sutra SVG transparan + *halftone dot grid*, 7 gelembung kaca (*glass bubbles*), 12 confetti mini, dan 6 *4-point sparkles* (mematuhi `prefers-reduced-motion`).
- **Guardrail Anti-Blur Firefox:** **DILARANG** memakai CSS 3D transform (`perspective`, `rotateX`, `rotateY`) pada kartu, gelombang SVG, maupun mesh Hero agar seluruh teks dan vektor tetap 100% tajam di Firefox.
