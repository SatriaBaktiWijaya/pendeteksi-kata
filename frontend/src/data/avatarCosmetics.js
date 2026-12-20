// ASIK! Coins & Geo-Squad Full-Body Customization Store (26 Costume Bundles: Avengers + Doomsday + Anime + Street)

const GAMIFICATION_STORAGE_KEY = 'asik_geosquad_shop_v5'
const PREV_STORAGE_KEY = 'asik_geosquad_shop_v4'

export const STARTER_COINS = 350

export const COSMETIC_SLOTS = [
  { id: 'bundles', label: 'Set Kostum', description: 'Paket 1 set lengkap Avengers, Doomsday, Anime, & Street!' },
  { id: 'aura', label: 'Aura', description: 'Efek energi bercahaya berlapis yang membungkus seluruh tubuh maskot' },
  { id: 'topwear', label: 'Baju & Jas', description: 'Kaos, hoodie, jas, batik, & kostum superhero/anime' },
  { id: 'bottomwear', label: 'Celana & Rok', description: 'Jeans, cargo, hakama, rok, & celana hero' },
  { id: 'headgear', label: 'Kepala', description: 'Helm Avengers, topi jerami, tiara, tudung, & mahkota' },
  { id: 'eyewear', label: 'Kacamata', description: 'Kacamata, visor HUD, blindfold, & lensa hero' },
  { id: 'footwear', label: 'Sepatu', description: 'Sneakers, boots thruster, boots Asgard, & sandal ninja' },
]

export const COSMETIC_BUNDLES = [
  // ── ORIGINAL 6 AVENGERS ──
  {
    id: 'bundle_iron_tech',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Iron Man',
    price: 240,
    rarity: 'Legendary',
    tagline: 'Armor merah-emas + Arc Reactor + Visor HUD & Thruster',
    items: { topwear: 'top_iron', bottomwear: 'bot_iron', headgear: 'head_iron', eyewear: 'eye_hud_gold', footwear: 'shoe_thruster', aura: 'aura_spark' },
  },
  {
    id: 'bundle_captain_shield',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Captain America',
    price: 220,
    rarity: 'Legendary',
    tagline: 'Suit biru bintang perak + Helm Sayap & Boots Merah',
    items: { topwear: 'top_cap', bottomwear: 'bot_cap', headgear: 'head_cap_wing', eyewear: 'eye_none', footwear: 'shoe_red_boots', aura: 'aura_none' },
  },
  {
    id: 'bundle_thor',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Thor Asgard',
    price: 240,
    rarity: 'Legendary',
    tagline: 'Armor Asgard perak + Jubah merah + Helm Bersayap + Kilat',
    items: { topwear: 'top_thor', bottomwear: 'bot_cargo', headgear: 'head_thor', eyewear: 'eye_none', footwear: 'shoe_boots', aura: 'aura_spark' },
  },
  {
    id: 'bundle_hulk',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Hulk Gamma',
    price: 185,
    rarity: 'Epic',
    tagline: 'Gaya Gamma kuat + Celana Ungu Ikonik + Aura Mint',
    items: { topwear: 'top_hulk', bottomwear: 'bot_hulk', headgear: 'head_none', eyewear: 'eye_none', footwear: 'shoe_none', aura: 'aura_mint' },
  },
  {
    id: 'bundle_widow',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Black Widow',
    price: 195,
    rarity: 'Epic',
    tagline: 'Suit taktis hitam + Emblem jam pasir merah & Boots Navy',
    items: { topwear: 'top_widow', bottomwear: 'bot_cargo', headgear: 'head_none', eyewear: 'eye_shades', footwear: 'shoe_boots', aura: 'aura_none' },
  },
  {
    id: 'bundle_hawkeye',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Hawkeye',
    price: 185,
    rarity: 'Rare',
    tagline: 'Rompi pemanah ungu-hitam + Kacamata Hitam & Boots',
    items: { topwear: 'top_hawkeye', bottomwear: 'bot_purple', headgear: 'head_none', eyewear: 'eye_shades', footwear: 'shoe_boots', aura: 'aura_none' },
  },

  // ── INFINITY SAGA & SEKUTU INTI ──
  {
    id: 'bundle_web_hero',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Spider-Man',
    price: 210,
    rarity: 'Epic',
    tagline: 'Kostum jaring merah-biru + Lensa Putih & Sneakers Web',
    items: { topwear: 'top_web', bottomwear: 'bot_web', headgear: 'head_none', eyewear: 'eye_web', footwear: 'shoe_web', aura: 'aura_none' },
  },
  {
    id: 'bundle_panther',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Black Panther',
    price: 235,
    rarity: 'Legendary',
    tagline: 'Vibranium hitam + Kalung cakar perak + Telinga Panther',
    items: { topwear: 'top_panther', bottomwear: 'bot_panther', headgear: 'head_panther', eyewear: 'eye_none', footwear: 'shoe_cyber', aura: 'aura_prism' },
  },
  {
    id: 'bundle_strange',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Doctor Strange',
    price: 230,
    rarity: 'Legendary',
    tagline: 'Tunik biru mistis + Eye of Agamotto + Jubah Merah + Surya',
    items: { topwear: 'top_strange', bottomwear: 'bot_cargo', headgear: 'head_none', eyewear: 'eye_none', footwear: 'shoe_boots', aura: 'aura_solar' },
  },
  {
    id: 'bundle_scarlet',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Scarlet Witch',
    price: 225,
    rarity: 'Legendary',
    tagline: 'Mantel merah chaos + Tiara Scarlet + Aura Prisma',
    items: { topwear: 'top_scarlet', bottomwear: 'bot_plaid_skirt', headgear: 'head_scarlet', eyewear: 'eye_none', footwear: 'shoe_red_boots', aura: 'aura_prism' },
  },
  {
    id: 'bundle_vision',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Vision',
    price: 215,
    rarity: 'Epic',
    tagline: 'Suit teal-merah + Mind Stone di dahi + Jubah Emas',
    items: { topwear: 'top_vision', bottomwear: 'bot_cap', headgear: 'head_vision', eyewear: 'eye_none', footwear: 'shoe_amber', aura: 'aura_solar' },
  },
  {
    id: 'bundle_captain_marvel',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Captain Marvel',
    price: 225,
    rarity: 'Legendary',
    tagline: 'Suit kosmik merah-biru bintang emas + Aura Surya',
    items: { topwear: 'top_cmarvel', bottomwear: 'bot_cap', headgear: 'head_none', eyewear: 'eye_none', footwear: 'shoe_red_boots', aura: 'aura_solar' },
  },
  {
    id: 'bundle_antman',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Ant-Man',
    price: 195,
    rarity: 'Epic',
    tagline: 'Suit Pym merah-hitam + Helm Antena Quantum + Visor',
    items: { topwear: 'top_antman', bottomwear: 'bot_cargo', headgear: 'head_ant', eyewear: 'eye_cyclops', footwear: 'shoe_web', aura: 'aura_none' },
  },
  {
    id: 'bundle_bucky',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Winter Soldier',
    price: 205,
    rarity: 'Epic',
    tagline: 'Jaket gelap + Lengan logam perak berbintang merah',
    items: { topwear: 'top_bucky', bottomwear: 'bot_cargo', headgear: 'head_none', eyewear: 'eye_shades', footwear: 'shoe_boots', aura: 'aura_none' },
  },
  {
    id: 'bundle_starlord',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set Star-Lord',
    price: 200,
    rarity: 'Epic',
    tagline: 'Jaket kulit marun Guardians + Visor Star-Lord + Roket',
    items: { topwear: 'top_starlord', bottomwear: 'bot_cargo', headgear: 'head_none', eyewear: 'eye_cyclops', footwear: 'shoe_rocket', aura: 'aura_starlight' },
  },
  {
    id: 'bundle_warmachine',
    slot: 'bundles',
    tag: 'avengers',
    name: 'Set War Machine',
    price: 220,
    rarity: 'Epic',
    tagline: 'Armor taktis abu-abu baja + Arc Reactor merah',
    items: { topwear: 'top_warmachine', bottomwear: 'bot_cargo', headgear: 'head_none', eyewear: 'eye_cyclops', footwear: 'shoe_boots', aura: 'aura_spark' },
  },

  // ── AVENGERS: DOOMSDAY (2026) & CROSSOVER ──
  {
    id: 'bundle_doom',
    slot: 'bundles',
    tag: 'doomsday',
    name: 'Set Doctor Doom',
    price: 260,
    rarity: 'Legendary',
    tagline: 'Tudung & Jubah Hijau Zamrud + Armor Baja + Aura Mint',
    items: { topwear: 'top_doom', bottomwear: 'bot_hakama', headgear: 'head_doom', eyewear: 'eye_visor', footwear: 'shoe_boots', aura: 'aura_mint' },
  },
  {
    id: 'bundle_sentry',
    slot: 'bundles',
    tag: 'doomsday',
    name: 'Set Sentry',
    price: 250,
    rarity: 'Legendary',
    tagline: 'Kostum emas New Avengers + Emblem S + Aura Surya',
    items: { topwear: 'top_sentry', bottomwear: 'bot_sentry', headgear: 'head_none', eyewear: 'eye_none', footwear: 'shoe_amber', aura: 'aura_solar' },
  },
  {
    id: 'bundle_f4',
    slot: 'bundles',
    tag: 'doomsday',
    name: 'Set Fantastic Four',
    price: 215,
    rarity: 'Epic',
    tagline: 'Suit biru retro Earth-828 + Emblem angka 4 + Sneakers',
    items: { topwear: 'top_f4', bottomwear: 'bot_jeans', headgear: 'head_none', eyewear: 'eye_none', footwear: 'shoe_white', aura: 'aura_spark' },
  },
  {
    id: 'bundle_xmen',
    slot: 'bundles',
    tag: 'doomsday',
    name: 'Set X-Men Squad',
    price: 220,
    rarity: 'Epic',
    tagline: 'Suit kuning-biru emblem X + Visor Optik Merah',
    items: { topwear: 'top_xmen', bottomwear: 'bot_cap', headgear: 'head_none', eyewear: 'eye_cyclops', footwear: 'shoe_boots', aura: 'aura_spark' },
  },

  // ── ANIME & POP CULTURE ──
  {
    id: 'bundle_shinobi',
    slot: 'bundles',
    tag: 'anime',
    name: 'Set Shinobi Oranye',
    price: 190,
    rarity: 'Epic',
    tagline: 'Jaket & celana oranye-hitam + Ikat Kepala & Sandal Ninja',
    items: { topwear: 'top_shinobi', bottomwear: 'bot_shinobi', headgear: 'head_headband', eyewear: 'eye_none', footwear: 'shoe_ninja', aura: 'aura_solar' },
  },
  {
    id: 'bundle_demon_haori',
    slot: 'bundles',
    tag: 'anime',
    name: 'Set Demon Haori',
    price: 210,
    rarity: 'Epic',
    tagline: 'Haori kotak hijau-hitam + Hakama gelap + Aura Mint',
    items: { topwear: 'top_haori', bottomwear: 'bot_hakama', headgear: 'head_none', eyewear: 'eye_none', footwear: 'shoe_ninja', aura: 'aura_mint' },
  },
  {
    id: 'bundle_pirate_king',
    slot: 'bundles',
    tag: 'anime',
    name: 'Set Raja Bajak Laut',
    price: 230,
    rarity: 'Legendary',
    tagline: 'Rompi merah + Topi Jerami ikonik + Celana Pendek Denim',
    items: { topwear: 'top_pirate', bottomwear: 'bot_denim_shorts', headgear: 'head_strawhat', eyewear: 'eye_none', footwear: 'shoe_amber', aura: 'aura_solar' },
  },
  {
    id: 'bundle_sorcerer',
    slot: 'bundles',
    tag: 'anime',
    name: 'Set Sorcerer Kaisen',
    price: 250,
    rarity: 'Legendary',
    tagline: 'Seragam kerah tinggi + Penutup Mata + Orbit Bintang',
    items: { topwear: 'top_sorcerer', bottomwear: 'bot_cargo', headgear: 'head_none', eyewear: 'eye_blindfold', footwear: 'shoe_boots', aura: 'aura_starlight' },
  },
  {
    id: 'bundle_wizard_campus',
    slot: 'bundles',
    tag: 'street',
    name: 'Set Penyihir Kampus',
    price: 175,
    rarity: 'Rare',
    tagline: 'Jubah Akademia + Topi Penyihir + Kacamata Peneliti',
    items: { topwear: 'top_royal', bottomwear: 'bot_purple', headgear: 'head_wizard', eyewear: 'eye_glasses', footwear: 'shoe_amber', aura: 'aura_prism' },
  },
  {
    id: 'bundle_nusantara_hype',
    slot: 'bundles',
    tag: 'street',
    name: 'Set Nusantara Street',
    price: 150,
    rarity: 'Rare',
    tagline: 'Batik Nusantara + Cargo Navy + Topi Kampus & Sneakers',
    items: { topwear: 'top_batik', bottomwear: 'bot_cargo', headgear: 'head_cap', eyewear: 'eye_shades', footwear: 'shoe_white', aura: 'aura_mint' },
  },
]

export const COSMETIC_ITEMS = [
  // ── 1. AURA ──
  { id: 'aura_none', slot: 'aura', name: 'Polos', price: 0, rarity: 'Common', color: '#94A3B8', tagline: 'Tanpa efek aura' },
  { id: 'aura_mint', slot: 'aura', name: 'Kabut Mint Santun', price: 45, rarity: 'Common', color: '#1CE3C8', tagline: 'Kabut energi mint & gelembung cahaya melayang' },
  { id: 'aura_sakura', slot: 'aura', name: 'Kelopak Sakura', price: 65, rarity: 'Rare', color: '#F472B6', tagline: 'Pusaran kelopak bunga sakura berkilau di sekeliling tubuh' },
  { id: 'aura_water', slot: 'aura', name: 'Riak Air & Ombak', price: 70, rarity: 'Rare', color: '#0EA5E9', tagline: 'Riak air melingkar, tetesan embun melayang & pusaran ombak lembut' },
  { id: 'aura_heart', slot: 'aura', name: 'Hati & Bokeh Pastel', price: 70, rarity: 'Rare', color: '#FB7185', tagline: 'Gelembung hati kecil, kilau bokeh lembut & gradasi pastel hangat' },
  { id: 'aura_nature', slot: 'aura', name: 'Flora & Sulur Alam', price: 75, rarity: 'Rare', color: '#22C55E', tagline: 'Daun hijau bercahaya & sulur tanaman hidup yang melingkari tubuh' },
  { id: 'aura_wind', slot: 'aura', name: 'Angin Tornado', price: 80, rarity: 'Rare', color: '#38BDF8', tagline: 'Pusaran angin biru-cyan melingkar dari kaki ke kepala' },
  { id: 'aura_frost', slot: 'aura', name: 'Kristal Es & Salju', price: 85, rarity: 'Rare', color: '#67E8F9', tagline: 'Kepingan salju, kabut dingin di bawah & kilau pecahan kristal tajam' },
  { id: 'aura_music', slot: 'aura', name: 'Gelombang Suara & Not', price: 90, rarity: 'Rare', color: '#EC4899', tagline: 'Garis equalizer berirama, riak getaran suara & not balok bercahaya' },
  { id: 'aura_solar', slot: 'aura', name: 'Aura Super Surya', price: 95, rarity: 'Epic', color: '#F59E0B', tagline: 'Aura energi emas bergerigi ala Super Saiyan + percikan' },
  { id: 'aura_toxic', slot: 'aura', name: 'Kabut Racun Miasma', price: 110, rarity: 'Epic', color: '#84CC16', tagline: 'Gelembung cairan pekat meletup & kabut miasma hijau-ungu menyengat' },
  { id: 'aura_fire', slot: 'aura', name: 'Api Membara', price: 115, rarity: 'Epic', color: '#F97316', tagline: 'Kobaran api menyala & bara api melayang di depan tubuh' },
  { id: 'aura_ink', slot: 'aura', name: 'Tinta Kaligrafi Sumi-e', price: 120, rarity: 'Epic', color: '#475569', tagline: 'Goresan kuas kaligrafi hitam-putih dinamis bergaya lukisan sumi-e' },
  { id: 'aura_starlight', slot: 'aura', name: 'Kosmik Galaksi', price: 125, rarity: 'Epic', color: '#6366F1', tagline: 'Nebula galaksi + cincin orbit melingkar depan & belakang' },
  { id: 'aura_runic', slot: 'aura', name: 'Lingkaran Sihir Rune', price: 130, rarity: 'Epic', color: '#A855F7', tagline: 'Lingkaran sihir geometris bercahaya, simbol rune & pola heksagonal' },
  { id: 'aura_prism', slot: 'aura', name: 'Prisma Geo-Squad', price: 140, rarity: 'Legendary', color: '#EC4899', tagline: 'Gelombang aurora pelangi & serpihan kristal bercahaya' },
  { id: 'aura_spark', slot: 'aura', name: 'Petir Super', price: 155, rarity: 'Legendary', color: '#3B5BFF', tagline: 'Sengatan petir elektrik bercahaya menyambar seluruh tubuh' },
  { id: 'aura_cyber', slot: 'aura', name: 'Aura Glitch Cyber', price: 165, rarity: 'Legendary', color: '#FACC15', tagline: 'Kontur petir emas-cyan + partikel energi piksel melayang' },
  { id: 'aura_menacing', slot: 'aura', name: 'Tekanan Komik ゴゴゴ', price: 175, rarity: 'Legendary', color: '#9333EA', tagline: 'Efek teks onomatopoeia manga ゴゴゴ dengan bayangan arsir tebal' },

  // ── 2. TOPWEAR (BAJU & JAS — 32 ITEM!) ──
  { id: 'top_none', slot: 'topwear', name: 'Polos', price: 0, rarity: 'Common', tagline: 'Warna asli badan maskot Geo-Squad' },
  { id: 'top_tee', slot: 'topwear', name: 'Kaos Ruang Santun', price: 30, rarity: 'Common', tagline: 'Kaos putih bersih aksen Cobalt' },
  { id: 'top_office_tie', slot: 'topwear', name: 'Kemeja & Dasi Merah', price: 45, rarity: 'Common', tagline: 'Kemeja putih rapi + dasi merah ala Anger' },
  { id: 'top_hoodie', slot: 'topwear', name: 'Hoodie Cobalt', price: 55, rarity: 'Common', tagline: 'Hoodie kampus bertali Mint' },
  { id: 'top_hoodie_lilac', slot: 'topwear', name: 'Hoodie Cozy Lilac', price: 60, rarity: 'Common', tagline: 'Hoodie empuk pastel ala Embarrassment' },
  { id: 'top_bomber', slot: 'topwear', name: 'Bomber Emerald', price: 70, rarity: 'Rare', tagline: 'Jaket bomber hijau segar street-style' },
  { id: 'top_varsity', slot: 'topwear', name: 'Jaket Varsity Tel-U', price: 85, rarity: 'Rare', tagline: 'Jaket kampus merah-putih ikonik' },
  { id: 'top_suit_purple', slot: 'topwear', name: 'Jas Ungu & Rompi', price: 95, rarity: 'Rare', tagline: 'Blazer ungu ber-rompi emas & dasi kupu' },
  { id: 'top_batik', slot: 'topwear', name: 'Batik Nusantara', price: 100, rarity: 'Epic', tagline: 'Kemeja motif geometris Nusantara' },
  // Avengers & Doomsday Tops
  { id: 'top_cap', slot: 'topwear', name: 'Suit Captain America', price: 120, rarity: 'Legendary', tagline: 'Kostum biru-putih-merah ber-bintang perak' },
  { id: 'top_thor', slot: 'topwear', name: 'Armor Thor Asgard', price: 130, rarity: 'Legendary', tagline: 'Armor gelap Asgard + 6 cakram perak & jubah merah' },
  { id: 'top_hulk', slot: 'topwear', name: 'Kaos Sobek Gamma', price: 85, rarity: 'Epic', tagline: 'Kaos hijau-ungu ikonik kekuatan Gamma' },
  { id: 'top_widow', slot: 'topwear', name: 'Suit Black Widow', price: 105, rarity: 'Epic', tagline: 'Suit taktis hitam + emblem jam pasir merah' },
  { id: 'top_hawkeye', slot: 'topwear', name: 'Rompi Hawkeye', price: 95, rarity: 'Rare', tagline: 'Rompi pemanah ungu-hitam + tali busur' },
  { id: 'top_iron', slot: 'topwear', name: 'Armor Iron Man', price: 150, rarity: 'Legendary', tagline: 'Armor merah-emas dengan Arc Reactor menyala' },
  { id: 'top_warmachine', slot: 'topwear', name: 'Armor War Machine', price: 135, rarity: 'Epic', tagline: 'Armor baja abu-abu gelap + Arc Reactor merah' },
  { id: 'top_web', slot: 'topwear', name: 'Kostum Spider-Man', price: 120, rarity: 'Epic', tagline: 'Baju superhero merah-biru motif jaring' },
  { id: 'top_panther', slot: 'topwear', name: 'Suit Black Panther', price: 140, rarity: 'Legendary', tagline: 'Vibranium hitam + kalung cakar perak Wakanda' },
  { id: 'top_strange', slot: 'topwear', name: 'Tunik Doctor Strange', price: 135, rarity: 'Legendary', tagline: 'Tunik biru mistis + Eye of Agamotto & jubah merah' },
  { id: 'top_scarlet', slot: 'topwear', name: 'Mantel Scarlet Witch', price: 130, rarity: 'Legendary', tagline: 'Korset & mantel merah tua energi chaos' },
  { id: 'top_vision', slot: 'topwear', name: 'Suit Vision', price: 120, rarity: 'Epic', tagline: 'Suit teal-merah + jubah emas elegan' },
  { id: 'top_cmarvel', slot: 'topwear', name: 'Suit Captain Marvel', price: 135, rarity: 'Legendary', tagline: 'Kostum kosmik merah-biru bintang emas' },
  { id: 'top_antman', slot: 'topwear', name: 'Suit Ant-Man', price: 110, rarity: 'Epic', tagline: 'Kostum Pym merah-hitam bergaris perak' },
  { id: 'top_bucky', slot: 'topwear', name: 'Jaket Winter Soldier', price: 125, rarity: 'Epic', tagline: 'Jaket taktis gelap + lengan logam perak berbintang' },
  { id: 'top_starlord', slot: 'topwear', name: 'Jaket Star-Lord', price: 115, rarity: 'Epic', tagline: 'Jaket kulit marun Guardians of the Galaxy' },
  { id: 'top_doom', slot: 'topwear', name: 'Jubah Doctor Doom', price: 155, rarity: 'Legendary', tagline: 'Jubah hijau zamrud + pelat armor baja perak' },
  { id: 'top_sentry', slot: 'topwear', name: 'Suit Golden Sentry', price: 145, rarity: 'Legendary', tagline: 'Suit emas berkilau + emblem S biru' },
  { id: 'top_f4', slot: 'topwear', name: 'Suit Fantastic Four', price: 120, rarity: 'Epic', tagline: 'Suit biru retro Earth-828 + emblem 4' },
  { id: 'top_xmen', slot: 'topwear', name: 'Suit X-Men Squad', price: 120, rarity: 'Epic', tagline: 'Suit kuning-biru taktis + emblem X' },
  // Anime & Campus Tops
  { id: 'top_shinobi', slot: 'topwear', name: 'Jaket Shinobi Oranye', price: 105, rarity: 'Epic', tagline: 'Jaket ninja oranye-hitam ber-ritsleting' },
  { id: 'top_haori', slot: 'topwear', name: 'Haori Kotak-Kotak', price: 115, rarity: 'Epic', tagline: 'Jubah haori kotak hijau-hitam anime' },
  { id: 'top_pirate', slot: 'topwear', name: 'Rompi Bajak Laut', price: 125, rarity: 'Epic', tagline: 'Rompi merah berkancing emas & sabuk kuning' },
  { id: 'top_sorcerer', slot: 'topwear', name: 'Seragam Sorcerer', price: 135, rarity: 'Legendary', tagline: 'Jaket kerah tinggi gelap berkancing emas' },
  { id: 'top_royal', slot: 'topwear', name: 'Jubah Akademia', price: 140, rarity: 'Legendary', tagline: 'Jubah biru dongker berlist emas mewah' },

  // ── 3. BOTTOMWEAR (CELANA & ROK — 17 ITEM!) ──
  { id: 'bot_none', slot: 'bottomwear', name: 'Polos', price: 0, rarity: 'Common', tagline: 'Warna asli kaki maskot Geo-Squad' },
  { id: 'bot_jeans', slot: 'bottomwear', name: 'Jeans Biru', price: 30, rarity: 'Common', tagline: 'Celana denim klasik nyaman' },
  { id: 'bot_shorts', slot: 'bottomwear', name: 'Celana Pendek Khaki', price: 35, rarity: 'Common', tagline: 'Celana pendek santai harian' },
  { id: 'bot_denim_shorts', slot: 'bottomwear', name: 'Pendek Denim Lipat', price: 45, rarity: 'Common', tagline: 'Celana pendek biru lipatan putih petualang' },
  { id: 'bot_purple', slot: 'bottomwear', name: 'Celana Formal Ungu', price: 45, rarity: 'Rare', tagline: 'Pasangan serasi Jas Ungu & Hawkeye' },
  { id: 'bot_cargo', slot: 'bottomwear', name: 'Cargo Deep Navy', price: 55, rarity: 'Common', tagline: 'Celana cargo taktis serbaguna' },
  { id: 'bot_cap', slot: 'bottomwear', name: 'Celana Taktis Biru', price: 65, rarity: 'Rare', tagline: 'Celana hero biru tua ber-strap taktis' },
  { id: 'bot_hulk', slot: 'bottomwear', name: 'Celana Ungu Hulk', price: 60, rarity: 'Epic', tagline: 'Celana ungu sobek ikonik Gamma' },
  { id: 'bot_panther', slot: 'bottomwear', name: 'Legging Vibranium', price: 95, rarity: 'Legendary', tagline: 'Celana Vibranium hitam bergaris ungu' },
  { id: 'bot_sentry', slot: 'bottomwear', name: 'Celana Emas Sentry', price: 90, rarity: 'Legendary', tagline: 'Celana hero kuning emas + sabuk biru' },
  { id: 'bot_skirt', slot: 'bottomwear', name: 'Rok Plisket Lilac', price: 60, rarity: 'Rare', tagline: 'Rok lipit pastel bergaya kampus' },
  { id: 'bot_plaid_skirt', slot: 'bottomwear', name: 'Rok Kotak Merah', price: 65, rarity: 'Rare', tagline: 'Rok motif plaid merah-navy klasik' },
  { id: 'bot_jogger', slot: 'bottomwear', name: 'Jogger Sport Mint', price: 70, rarity: 'Epic', tagline: 'Jogger hitam strip neon Mint' },
  { id: 'bot_shinobi', slot: 'bottomwear', name: 'Celana Shinobi Oranye', price: 75, rarity: 'Rare', tagline: 'Celana oranye dengan perban lutut putih' },
  { id: 'bot_hakama', slot: 'bottomwear', name: 'Hakama Gelap', price: 85, rarity: 'Epic', tagline: 'Celana lebar samurai / Doom hitam elegan' },
  { id: 'bot_web', slot: 'bottomwear', name: 'Celana Spider-Man', price: 90, rarity: 'Epic', tagline: 'Celana ketat biru-merah superhero' },
  { id: 'bot_iron', slot: 'bottomwear', name: 'Armor Legging Iron', price: 110, rarity: 'Legendary', tagline: 'Pelindung kaki armor merah-emas' },

  // ── 4. HEADGEAR (KEPALA — 18 ITEM!) ──
  { id: 'head_none', slot: 'headgear', name: 'Polos', price: 0, rarity: 'Common', tagline: 'Tanpa aksesoris kepala' },
  { id: 'head_beanie', slot: 'headgear', name: 'Beanie Hangat', price: 40, rarity: 'Common', tagline: 'Kupluk rajut oranye ber-pompom' },
  { id: 'head_cap', slot: 'headgear', name: 'Topi Kampus', price: 55, rarity: 'Common', tagline: 'Topi baseball Cobalt kasual' },
  { id: 'head_catears', slot: 'headgear', name: 'Telinga Kucing Neon', price: 65, rarity: 'Rare', tagline: 'Bando telinga kucing pink-cyan imut' },
  { id: 'head_headband', slot: 'headgear', name: 'Ikat Kepala Shinobi', price: 75, rarity: 'Rare', tagline: 'Ikat kepala biru-hitam berpelat perak' },
  { id: 'head_headphones', slot: 'headgear', name: 'Headphone Studio', price: 80, rarity: 'Rare', tagline: 'Headphone pro bantalan Mint' },
  { id: 'head_beret', slot: 'headgear', name: 'Baret Bauhaus', price: 90, rarity: 'Epic', tagline: 'Topi baret seniman warna Berry' },
  { id: 'head_wizard', slot: 'headgear', name: 'Topi Penyihir', price: 100, rarity: 'Epic', tagline: 'Topi lancip ungu-emas berbintang' },
  { id: 'head_strawhat', slot: 'headgear', name: 'Topi Jerami Ikonik', price: 115, rarity: 'Epic', tagline: 'Topi jerami kuning berpita merah' },
  // Avengers & Doomsday Headgear
  { id: 'head_cap_wing', slot: 'headgear', name: 'Helm Captain America', price: 115, rarity: 'Legendary', tagline: 'Helm biru berhuruf A & sayap putih' },
  { id: 'head_thor', slot: 'headgear', name: 'Helm Sayap Thor', price: 125, rarity: 'Legendary', tagline: 'Helm perak Asgard dengan sayap kembar' },
  { id: 'head_panther', slot: 'headgear', name: 'Telinga Black Panther', price: 120, rarity: 'Legendary', tagline: 'Telinga Vibranium hitam berlist perak' },
  { id: 'head_scarlet', slot: 'headgear', name: 'Tiara Scarlet Witch', price: 120, rarity: 'Legendary', tagline: 'Mahkota lancip merah energi chaos' },
  { id: 'head_vision', slot: 'headgear', name: 'Mind Stone Vision', price: 110, rarity: 'Epic', tagline: 'Permata Mind Stone kuning bercahaya di dahi' },
  { id: 'head_ant', slot: 'headgear', name: 'Helm Ant-Man', price: 115, rarity: 'Epic', tagline: 'Helm Quantum perak ber-antena ganda' },
  { id: 'head_doom', slot: 'headgear', name: 'Tudung Doctor Doom', price: 135, rarity: 'Legendary', tagline: 'Tudung hijau zamrud misterius Doomsday' },
  { id: 'head_iron', slot: 'headgear', name: 'Crest Iron Man', price: 130, rarity: 'Legendary', tagline: 'Pelindung dahi armor merah-emas' },
  { id: 'head_crown', slot: 'headgear', name: 'Mahkota Santun', price: 150, rarity: 'Legendary', tagline: 'Mahkota emas 3 permata juara' },

  // ── 5. EYEWEAR (KACAMATA — 8 ITEM!) ──
  { id: 'eye_none', slot: 'eyewear', name: 'Polos', price: 0, rarity: 'Common', tagline: 'Tanpa kacamata' },
  { id: 'eye_glasses', slot: 'eyewear', name: 'Kacamata Peneliti', price: 45, rarity: 'Common', tagline: 'Frame bulat cerdas ala peneliti' },
  { id: 'eye_shades', slot: 'eyewear', name: 'Kacamata Hitam', price: 75, rarity: 'Rare', tagline: 'Kacamata gelap santai penuh gaya' },
  { id: 'eye_blindfold', slot: 'eyewear', name: 'Penutup Mata Sorcerer', price: 90, rarity: 'Epic', tagline: 'Penutup mata hitam keren ala anime' },
  { id: 'eye_web', slot: 'eyewear', name: 'Lensa Spider-Man', price: 95, rarity: 'Epic', tagline: 'Lensa mata putih berbingkai hitam ikonik' },
  { id: 'eye_cyclops', slot: 'eyewear', name: 'Visor Optik Merah', price: 105, rarity: 'Epic', tagline: 'Visor merah menyala ala X-Men & Star-Lord' },
  { id: 'eye_visor', slot: 'eyewear', name: 'Visor Cyber Mint', price: 110, rarity: 'Epic', tagline: 'Visor futuristik bening berkilau' },
  { id: 'eye_hud_gold', slot: 'eyewear', name: 'Visor HUD Iron Man', price: 135, rarity: 'Legendary', tagline: 'Visor hologram emas Iron Tech' },

  // ── 6. FOOTWEAR (SEPATU — 12 ITEM!) ──
  { id: 'shoe_none', slot: 'footwear', name: 'Kaki Polos', price: 0, rarity: 'Common', tagline: 'Kaki polos sesuai warna maskot' },
  { id: 'shoe_white', slot: 'footwear', name: 'Sneakers Ice', price: 30, rarity: 'Common', tagline: 'Sneakers putih bersih sol Cobalt' },
  { id: 'shoe_pink_high', slot: 'footwear', name: 'High-Top Berry', price: 45, rarity: 'Common', tagline: 'Sneakers high-top pink-putih kasual' },
  { id: 'shoe_purple', slot: 'footwear', name: 'Sneakers Ungu-Emas', price: 55, rarity: 'Rare', tagline: 'Sneakers chunky bertali kuning emas' },
  { id: 'shoe_ninja', slot: 'footwear', name: 'Sandal Shinobi', price: 60, rarity: 'Rare', tagline: 'Sandal ninja biru gelap lincah' },
  { id: 'shoe_boots', slot: 'footwear', name: 'Boots Deep Navy', price: 65, rarity: 'Rare', tagline: 'Boots tangguh aksen Mint' },
  { id: 'shoe_red_boots', slot: 'footwear', name: 'Boots Merah Hero', price: 70, rarity: 'Rare', tagline: 'Boots tempur merah ala Captain America & Scarlet' },
  { id: 'shoe_amber', slot: 'footwear', name: 'Loafer Kampus', price: 70, rarity: 'Rare', tagline: 'Sepatu santai warna Amber hangat' },
  { id: 'shoe_web', slot: 'footwear', name: 'Sneakers Spider-Man', price: 85, rarity: 'Epic', tagline: 'Sneakers merah-hitam bertali jaring' },
  { id: 'shoe_cyber', slot: 'footwear', name: 'Sepatu Vibranium Glow', price: 105, rarity: 'Epic', tagline: 'Sepatu hitam bersol neon energi' },
  { id: 'shoe_rocket', slot: 'footwear', name: 'Sepatu Roket', price: 125, rarity: 'Legendary', tagline: 'Sneakers merah berapi pendorong' },
  { id: 'shoe_thruster', slot: 'footwear', name: 'Boots Thruster Iron', price: 145, rarity: 'Legendary', tagline: 'Boots armor merah-emas berapi biru' },
]

export const COSMETIC_BY_ID = Object.fromEntries(COSMETIC_ITEMS.map((item) => [item.id, item]))
export const BUNDLE_BY_ID = Object.fromEntries(COSMETIC_BUNDLES.map((b) => [b.id, b]))

export const DEFAULT_EQUIPPED = {
  aura: 'aura_none',
  topwear: 'top_none',
  bottomwear: 'bot_none',
  headgear: 'head_none',
  eyewear: 'eye_none',
  footwear: 'shoe_none',
}

const DEFAULT_OWNED = COSMETIC_ITEMS.filter((it) => it.price === 0).map((it) => it.id)

export function getDefaultGamificationState() {
  return {
    coins: STARTER_COINS,
    totalCoinsEarned: STARTER_COINS,
    ownedIds: [...DEFAULT_OWNED],
    ownedBundles: [],
    equipped: { ...DEFAULT_EQUIPPED },
  }
}

export function loadGamificationState() {
  try {
    // Dev-only preview trigger (?devUnlock=1 unlocks everything locally; ?devReset=1 restores normal locked user state)
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      if (params.get('devReset') === '1') {
        const fresh = getDefaultGamificationState()
        saveGamificationState(fresh)
        return fresh
      }
      if (params.get('devUnlock') === '1') {
        const current = (() => {
          try {
            return JSON.parse(window.localStorage.getItem(GAMIFICATION_STORAGE_KEY) || 'null')
          } catch {
            return null
          }
        })()
        const unlockedAll = {
          coins: 9999,
          totalCoinsEarned: 9999,
          ownedIds: COSMETIC_ITEMS.map((it) => it.id),
          ownedBundles: COSMETIC_BUNDLES.map((b) => b.id),
          equipped: current?.equipped || { ...DEFAULT_EQUIPPED },
        }
        saveGamificationState(unlockedAll)
        return unlockedAll
      }
    }

    const raw = window.localStorage.getItem(GAMIFICATION_STORAGE_KEY)
    if (!raw) {
      let coins = STARTER_COINS
      const prevRaw = window.localStorage.getItem(PREV_STORAGE_KEY)
      if (prevRaw) {
        const prev = JSON.parse(prevRaw)
        coins = Math.max(STARTER_COINS, Number(prev?.coins) || STARTER_COINS)
      }
      const fresh = { ...getDefaultGamificationState(), coins, totalCoinsEarned: coins }
      saveGamificationState(fresh)
      return fresh
    }
    const parsed = JSON.parse(raw)
    const ownedSet = new Set([
      ...DEFAULT_OWNED,
      ...(Array.isArray(parsed?.ownedIds) ? parsed.ownedIds.filter((id) => COSMETIC_BY_ID[id]) : []),
    ])
    const ownedBundles = Array.isArray(parsed?.ownedBundles)
      ? parsed.ownedBundles.filter((id) => BUNDLE_BY_ID[id])
      : []
    const equipped = { ...DEFAULT_EQUIPPED }
    for (const slot of ['aura', 'topwear', 'bottomwear', 'headgear', 'eyewear', 'footwear']) {
      const candidate = parsed?.equipped?.[slot]
      if (candidate && ownedSet.has(candidate) && COSMETIC_BY_ID[candidate]?.slot === slot) {
        equipped[slot] = candidate
      }
    }
    return {
      coins: Math.max(0, Number(parsed?.coins) || 0),
      totalCoinsEarned: Math.max(0, Number(parsed?.totalCoinsEarned) || STARTER_COINS),
      ownedIds: Array.from(ownedSet),
      ownedBundles,
      equipped,
    }
  } catch {
    return getDefaultGamificationState()
  }
}

export function saveGamificationState(state) {
  try {
    window.localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors
  }
  return state
}

export function calculateQuestCoinReward({
  correctCount = 0,
  maxStreak = 0,
  newlyUnlockedCount = 0,
  completedSession = true,
}) {
  const fromCorrect = Math.max(0, Number(correctCount) || 0) * 15
  const fromStreak = Math.max(0, Number(maxStreak) || 0) * 10
  const fromUnlock = Math.max(0, Number(newlyUnlockedCount) || 0) * 20
  const fromCompletion = completedSession ? 25 : 0
  const total = fromCorrect + fromStreak + fromUnlock + fromCompletion
  return { total, breakdown: { fromCorrect, fromStreak, fromUnlock, fromCompletion } }
}

export function awardQuestCoins(currentState, rewardInput) {
  const reward = calculateQuestCoinReward(rewardInput)
  const nextState = {
    ...currentState,
    coins: currentState.coins + reward.total,
    totalCoinsEarned: currentState.totalCoinsEarned + reward.total,
  }
  saveGamificationState(nextState)
  return { nextState, reward }
}

export function buyAndEquipCosmetic(currentState, itemId) {
  const bundle = BUNDLE_BY_ID[itemId]
  if (bundle) {
    const alreadyOwned = (currentState.ownedBundles || []).includes(bundle.id)
    const bundleItemIds = Object.values(bundle.items).filter((id) => COSMETIC_BY_ID[id])
    if (alreadyOwned) {
      const nextState = {
        ...currentState,
        ownedIds: Array.from(new Set([...currentState.ownedIds, ...bundleItemIds])),
        equipped: { ...DEFAULT_EQUIPPED, ...bundle.items },
      }
      saveGamificationState(nextState)
      return { ok: true, purchased: false, state: nextState, item: bundle }
    }
    if (currentState.coins < bundle.price) {
      return {
        ok: false,
        reason: `Koin kurang! Butuh ${bundle.price - currentState.coins} Koin lagi.`,
        state: currentState,
      }
    }
    const nextState = {
      ...currentState,
      coins: currentState.coins - bundle.price,
      ownedBundles: [...(currentState.ownedBundles || []), bundle.id],
      ownedIds: Array.from(new Set([...currentState.ownedIds, ...bundleItemIds])),
      equipped: { ...DEFAULT_EQUIPPED, ...bundle.items },
    }
    saveGamificationState(nextState)
    return { ok: true, purchased: true, state: nextState, item: bundle }
  }

  const item = COSMETIC_BY_ID[itemId]
  if (!item) return { ok: false, reason: 'Item tidak ditemukan.', state: currentState }

  const alreadyOwned = currentState.ownedIds.includes(itemId)
  if (alreadyOwned) {
    const nextState = {
      ...currentState,
      equipped: { ...currentState.equipped, [item.slot]: itemId },
    }
    saveGamificationState(nextState)
    return { ok: true, purchased: false, state: nextState, item }
  }

  if (currentState.coins < item.price) {
    return {
      ok: false,
      reason: `Koin kurang! Butuh ${item.price - currentState.coins} Koin lagi.`,
      state: currentState,
    }
  }

  const nextState = {
    ...currentState,
    coins: currentState.coins - item.price,
    ownedIds: [...currentState.ownedIds, itemId],
    equipped: { ...currentState.equipped, [item.slot]: itemId },
  }
  saveGamificationState(nextState)
  return { ok: true, purchased: true, state: nextState, item }
}

export function shuffleOwnedCosmetics(currentState) {
  const nextEquipped = { ...currentState.equipped }
  for (const slot of ['aura', 'topwear', 'bottomwear', 'headgear', 'eyewear', 'footwear']) {
    const ownedInSlot = COSMETIC_ITEMS.filter(
      (item) => item.slot === slot && currentState.ownedIds.includes(item.id),
    )
    if (ownedInSlot.length > 0) {
      const nonFree = ownedInSlot.filter((item) => item.price > 0)
      const pool = nonFree.length > 0 ? nonFree : ownedInSlot
      const pick = pool[Math.floor(Math.random() * pool.length)]
      nextEquipped[slot] = pick.id
    }
  }
  const nextState = { ...currentState, equipped: nextEquipped }
  saveGamificationState(nextState)
  return nextState
}

export function hasActiveCosmetics(cosmetics) {
  if (!cosmetics) return false
  return Boolean(
    (cosmetics.aura && cosmetics.aura !== 'aura_none') ||
      (cosmetics.topwear && cosmetics.topwear !== 'top_none') ||
      (cosmetics.bottomwear && cosmetics.bottomwear !== 'bot_none') ||
      (cosmetics.headgear && cosmetics.headgear !== 'head_none') ||
      (cosmetics.eyewear && cosmetics.eyewear !== 'eye_none') ||
      (cosmetics.footwear && cosmetics.footwear !== 'shoe_none'),
  )
}
