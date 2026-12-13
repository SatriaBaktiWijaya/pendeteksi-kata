"""
Seeder paket awal (~35 aturan) Auto-Label Terkurasi (Exact & Phrase Combo)
untuk Sarkasme [3], Ironi [5], dan kategori rawan keliru [4, 6–11].

Seluruh pola multi-kata/kombinasi dirancang agar aman dari false positive
pada kalimat pujian tulus (mis. "Presentasi kalian keren banget!").

Cara pakai:
    python seed_autolabel_rules.py
"""

from app.database import SessionLocal, init_db
from app.models import AutoLabelRule
from app.services.analyzer import normalize_for_exact_rule
from app.taxonomy import get_category_by_code

STARTER_RULES: list[tuple[str, str, int, str]] = [
    # ==========================================================
    # [3] SARKASTIK — Pujian literal yang dibalikkan oleh realita / emoji
    # ==========================================================
    (
        "exact",
        "Wah keren banget ya, baru datang pas semua tugasnya udah selesai 🙂",
        3,
        "Pujian literal ('keren banget ya') yang dibalikkan oleh keterlambatan + emoji pasif-agresif 🙂.",
    ),
    (
        "phrase_combo",
        "keren banget|keren sih|mantap banget + baru datang|baru dateng|telat|udah selesai|udah beres",
        3,
        "Kontras pujian literal terhadap pihak yang datang terlambat atau saat pekerjaan selesai.",
    ),
    (
        "phrase_combo",
        "hebat banget|hebat sih|salut banget + baru datang|baru dateng|telat|udah beres|udah selesai|cuma nonton|gak kerja|ga kerja",
        3,
        "Sindiran sarkastik menggunakan pujian berlebihan untuk kontribusi minim atau keterlambatan.",
    ),
    (
        "phrase_combo",
        "rajin banget|gercep banget|cepet banget + baru muncul|baru bales|baru balas|telat|besok aja|minggu depan",
        3,
        "Sarkasme memuji kerajinan/kecepatan padahal realitanya lambat atau terlambat.",
    ),
    (
        "phrase_combo",
        "pinter banget|pintar banget|jenius banget|cerdas banget + gak baca|ga baca|tidak baca|salah terus|ngawur|asal",
        3,
        "Pujian kecerdasan yang diarahkan untuk menyindir kekeliruan atau kelalaian.",
    ),
    (
        "phrase_combo",
        "bagus deh|bagus banget|oke deh + terserah|terserah kamu|terserah lu|terserah lo|maksimal + 🙃|🙂",
        3,
        "Ungkapan persetujuan semu pasif-agresif dengan penanda paralinguistik sarkastik.",
    ),
    (
        "phrase_combo",
        "bagus deh + kalau menurut kamu udah maksimal|kalo menurut kamu udah maksimal",
        3,
        "Pujian semu yang menyindir standar kualitas lawan bicara.",
    ),
    (
        "phrase_combo",
        "keren banget|bagus banget|hebat banget + sampai ngantuk|sampe ngantuk|bikin ngantuk|😴",
        3,
        "Kontras pujian terhadap presentasi/karya dengan reaksi bosan atau mengantuk.",
    ),
    (
        "phrase_combo",
        "makasih banget|terima kasih banyak + gak dibantu|ga dibantu|tidak dibantu|udah ngerusak|bikin ribet",
        3,
        "Ucapan terima kasih sarkastik atas tindakan yang justru merugikan.",
    ),
    (
        "phrase_combo",
        "lucu banget|ngakak banget + argumen kamu|argumen lu|argumen lo|🤡",
        3,
        "Cemoohan sarkastik meremehkan argumen lawan bicara.",
    ),
    (
        "phrase_combo",
        "sabar banget|baik banget + nunggu 2 jam|nunggu berjam|nunggu lama|dighosting|dianggurin",
        3,
        "Pujian sarkastik atas waktu tunggu atau pengabaian yang terlalu lama.",
    ),
    (
        "phrase_combo",
        "wah hebat|wah keren|wah mantap + 🙃",
        3,
        "Pujian ekspresif yang dibalikkan maknanya oleh emoji terbalik 🙃.",
    ),
    (
        "phrase_combo",
        "selamat ya + berhasil bikin ribet|berhasil gagalin|bikin kacau|telat lagi",
        3,
        "Ucapan selamat bernada sindiran tajam terhadap kegagalan atau kekacauan.",
    ),
    (
        "phrase_combo",
        "paling bener|paling benar|paling suci + deh|sih|sendiri",
        3,
        "Sindiran sarkastik terhadap pihak yang dianggap merasa paling benar.",
    ),
    # ==========================================================
    # [5] IRONI — Kontras antara janji/ekspektasi dan kenyataan
    # ==========================================================
    (
        "phrase_combo",
        "katanya prioritas|katanya layanan 24 jam|katanya 24 jam + minggu depan|besoknya|lama banget|gak dibalas|ga dibalas|tidak dibalas",
        5,
        "Kontras situasional antara klaim layanan cepat/prioritas dan respons yang sangat lambat.",
    ),
    (
        "phrase_combo",
        "katanya gratis|bilangnya gratis + suruh bayar|malah bayar|kena biaya|tetap bayar",
        5,
        "Kontras ironis antara janji gratis dan kewajiban membayar di realita.",
    ),
    (
        "phrase_combo",
        "katanya profesional|bilangnya profesional + berantakan|telat terus|gak jelas|ga jelas|asal-asalan",
        5,
        "Ironi yang mempertentangkan label profesional dengan kualitas kerja yang buruk.",
    ),
    (
        "phrase_combo",
        "katanya cepat|katanya satset|katanya instan + nunggu lama|berhari-hari|berjam-jam|lemot",
        5,
        "Ironi antara klaim kecepatan layanan dan waktu tunggu yang lambat.",
    ),
    (
        "phrase_combo",
        "bilangnya siap|katanya udah siap + ternyata belum|masih kosong|belum dikerjain|belum dikerjakan",
        5,
        "Kontras ironis antara pengakuan kesiapan dan kondisi sebenarnya.",
    ),
    # ==========================================================
    # [4] MENGHINA — Serangan personal / merendahkan martabat
    # ==========================================================
    (
        "phrase_combo",
        "gak punya otak|ga punya otak|tidak punya otak|otak di dengkul|otak udang",
        4,
        "Serangan langsung yang merendahkan kecerdasan dan martabat personal.",
    ),
    (
        "phrase_combo",
        "dasar tolol|dasar goblok|dasar bodoh|dasar bego|dasar dungu",
        4,
        "Pelabelan makian eksplisit terhadap individu atau kelompok.",
    ),
    (
        "phrase_combo",
        "gak tahu malu|ga tau malu|tidak tahu malu|muka tembok",
        4,
        "Ungkapan merendahkan karakter atau harga diri lawan bicara.",
    ),
    (
        "phrase_combo",
        "argumennya brainrot|beneran brainrot|delulu banget",
        4,
        "Pelabelan slang internet yang meremehkan kapasitas berpikir lawan bicara.",
    ),
    # ==========================================================
    # [6] MEMARAHI — Bentakan / perintah agresif
    # ==========================================================
    (
        "phrase_combo",
        "diam kamu|diem lo|diem lu + jangan ikut campur|gak paham|ga paham|tidak paham",
        6,
        "Perintah membungkam secara agresif dan bernada membentak.",
    ),
    (
        "phrase_combo",
        "jangan sok tahu|jangan sok tau + urus diri sendiri|diam aja|diem aja",
        6,
        "Luapan amarah langsung disertai perintah keras.",
    ),
    (
        "phrase_combo",
        "bisa gak sih|bisa ga sih + mikir dulu|kerjanya bener|yang bener",
        6,
        "Nada membentak yang menekan lawan bicara secara agresif.",
    ),
    # ==========================================================
    # [7] TEGURAN — Peringatan langsung tegas/keras
    # ==========================================================
    (
        "phrase_combo",
        "tolong jaga sikap + jangan asal|etika|sopan",
        7,
        "Teguran langsung terhadap perilaku atau etika lawan bicara.",
    ),
    (
        "phrase_combo",
        "tolong dibaca lagi|tolong dong dibaca + sebelum nanya|pengumumannya",
        7,
        "Teguran tegas agar lawan bicara membaca informasi sebelum bertanya.",
    ),
    (
        "phrase_combo",
        "sudah bilang berkali-kali|udah dibilangin berkali-kali + jangan asal|yang bener",
        7,
        "Peringatan berulang dengan nada tegas terhadap kesalahan yang sama.",
    ),
    # ==========================================================
    # [8] KRITIK BERLEBIHAN — Menghakimi total tanpa solusi
    # ==========================================================
    (
        "phrase_combo",
        "gagal total + tidak berguna|gak berguna|ga berguna|percuma|sampah",
        8,
        "Penilaian ekstrem yang menyudutkan secara menyeluruh tanpa solusi konstruktif.",
    ),
    (
        "phrase_combo",
        "tidak ada gunanya|gak ada gunanya|ga ada gunanya + sama sekali|bubar aja|tutup aja",
        8,
        "Kritik menghakimi ekstrem yang menolak keseluruhan upaya pihak lain.",
    ),
    # ==========================================================
    # [9] PROVOKATIF — Hasutan / pancingan konflik
    # ==========================================================
    (
        "phrase_combo",
        "ayo boikot|boikot aja + sekalian|siapa yang berani|rame-rame",
        9,
        "Ajakan provokatif untuk memicu konflik atau aksi penolakan massal.",
    ),
    (
        "phrase_combo",
        "viralkan aja|spill aja namanya + biar kapok|biar tau rasa|biar rame",
        9,
        "Hasutan untuk memicu kegaduhan atau perundungan daring.",
    ),
    # ==========================================================
    # [10] KELUHAN/EMOSIONAL — Luapan frustrasi / kelelahan negatif
    # ==========================================================
    (
        "phrase_combo",
        "capek banget|cape banget|lelah banget + error|gak kelar|ga kelar|nunggu terus|ribet banget",
        10,
        "Ekspresi kelelahan emosional dan frustrasi terhadap kendala berlarut.",
    ),
    (
        "phrase_combo",
        "muak banget|kesel banget|kesal banget + sistem error|nunggu terus|tiap hari begini",
        10,
        "Luapan emosi negatif yang menggambarkan kekecewaan berat.",
    ),
    # ==========================================================
    # [11] BAHASA BERULANG — Pengulangan kata / tanda baca ekstrem
    # ==========================================================
    (
        "phrase_combo",
        "woy woy|woi woi + baca dong|jawab dong|halo|!!!",
        11,
        "Pengulangan kata panggilan agresif disertai penekanan paralinguistik berlebih.",
    ),
]


def _normalize_pattern(rule_type: str, pattern: str) -> str:
    if rule_type == "exact":
        return normalize_for_exact_rule(pattern)
    clauses = []
    for clause in pattern.split("+"):
        alts = [" ".join(a.strip().lower().split()) for a in clause.split("|") if a.strip()]
        if alts:
            clauses.append("|".join(alts))
    return " + ".join(clauses)


def seed_autolabel_rules() -> tuple[int, int]:
    init_db()
    inserted = 0
    skipped = 0

    with SessionLocal() as db:
        for rule_type, raw_pattern, code, note in STARTER_RULES:
            cleaned = _normalize_pattern(rule_type, raw_pattern)
            existing = (
                db.query(AutoLabelRule)
                .filter(AutoLabelRule.rule_type == rule_type, AutoLabelRule.pattern == cleaned)
                .first()
            )
            if existing is not None:
                skipped += 1
                continue

            cat = get_category_by_code(code)
            db.add(
                AutoLabelRule(
                    rule_type=rule_type,
                    pattern=cleaned,
                    category_code=cat.code,
                    main_category=cat.main_category,
                    category_name=cat.category_name,
                    note=note,
                    source="starter_seed",
                    is_active=True,
                    hit_count=0,
                    created_by="Starter Seed ASIK!",
                )
            )
            inserted += 1

        db.commit()

    return inserted, skipped


if __name__ == "__main__":
    ins, skp = seed_autolabel_rules()
    print(f"[OK] Auto-Label Starter Rules seeded -> inserted={ins}, skipped={skp}")
