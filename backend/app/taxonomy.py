from dataclasses import dataclass
import re


@dataclass(frozen=True)
class TaxonomyCategory:
    code: int
    main_category: str
    category_name: str
    description: str


TAXONOMY_BY_CODE: dict[int, TaxonomyCategory] = {
    1: TaxonomyCategory(
        code=1,
        main_category="Kesopanan",
        category_name="Kesopanan positif",
        description="Tuturan ramah, apresiasi, dukungan, solidaritas, pujian tulus, dan kedekatan sosial.",
    ),
    2: TaxonomyCategory(
        code=2,
        main_category="Kesopanan",
        category_name="Kesopanan negatif",
        description="Tuturan formal, penghormatan, permohonan maaf, mitigasi/hedging, dan menjaga ruang otonomi lawan tutur.",
    ),
    3: TaxonomyCategory(
        code=3,
        main_category="Ketidaksopanan",
        category_name="Sarkastik",
        description="Sindiran tajam yang membalikkan makna literal untuk mencemooh atau merendahkan secara tidak langsung.",
    ),
    4: TaxonomyCategory(
        code=4,
        main_category="Ketidaksopanan",
        category_name="Menghina",
        description="Serangan personal, makian, pelecehan verbal, atau pelabelan merendahkan martabat individu/kelompok.",
    ),
    5: TaxonomyCategory(
        code=5,
        main_category="Ketidaksopanan",
        category_name="Ironi",
        description="Kontras antara harapan/pernyataan literal dengan realitas situasi yang bernada menyindir atau kecewa.",
    ),
    6: TaxonomyCategory(
        code=6,
        main_category="Ketidaksopanan",
        category_name="Memarahi",
        description="Ekspresi kemarahan langsung, bentakan, nada perintah kasar, atau luapan emosi agresif.",
    ),
    7: TaxonomyCategory(
        code=7,
        main_category="Ketidaksopanan",
        category_name="Teguran",
        description="Peringatan atau koreksi langsung bernada tegas/keras terhadap perilaku yang dianggap keliru.",
    ),
    8: TaxonomyCategory(
        code=8,
        main_category="Ketidaksopanan",
        category_name="Kritik berlebihan",
        description="Kritik yang tidak proporsional, menghakimi secara ekstrem, atau menyudutkan tanpa solusi konstruktif.",
    ),
    9: TaxonomyCategory(
        code=9,
        main_category="Ketidaksopanan",
        category_name="Provokatif",
        description="Ujaran pancingan, hasutan, atau tantangan yang bertujuan memicu emosi, konflik, atau perdebatan panas.",
    ),
    10: TaxonomyCategory(
        code=10,
        main_category="Ketidaksopanan",
        category_name="Keluhan/emosional",
        description="Luapan keluhan, frustrasi, kekecewaan, atau ekspresi emosional negatif yang tidak terkendali.",
    ),
    11: TaxonomyCategory(
        code=11,
        main_category="Ketidaksopanan",
        category_name="Bahasa berulang",
        description="Pengulangan kata, huruf, tanda baca, atau spam tekstual/paralinguistik yang menekan atau mengganggu.",
    ),
}

CATEGORY_ALIASES: dict[str, int] = {
    "1": 1,
    "kesopanan positif": 1,
    "sopan positif": 1,
    "positif": 1,
    "2": 2,
    "kesopanan negatif": 2,
    "sopan negatif": 2,
    "3": 3,
    "sarkastik": 3,
    "sarkasme": 3,
    "sarkas": 3,
    "4": 4,
    "menghina": 4,
    "penghinaan": 4,
    "hinaan": 4,
    "5": 5,
    "ironi": 5,
    "ironis": 5,
    "6": 6,
    "memarahi": 6,
    "marah": 6,
    "kemarahan": 6,
    "7": 7,
    "teguran": 7,
    "menegur": 7,
    "8": 8,
    "kritik berlebihan": 8,
    "kritik keras": 8,
    "kritik tajam": 8,
    "9": 9,
    "provokatif": 9,
    "provokasi": 9,
    "memprovokasi": 9,
    "10": 10,
    "keluhan/emosional": 10,
    "keluhan / emosional": 10,
    "keluhan emosional": 10,
    "keluhan": 10,
    "emosional": 10,
    "11": 11,
    "bahasa berulang": 11,
    "pengulangan bahasa": 11,
    "repetitif": 11,
    "berulang": 11,
}


def normalize_main_category(raw: str | None, fallback_code: int | None = None) -> str:
    if raw:
        cleaned = re.sub(r"\s+", " ", str(raw).strip().lower())
        cleaned = cleaned.replace("ketidaksopanasan", "ketidaksopanan")
        cleaned = cleaned.replace("tidak sopan", "ketidaksopanan")
        cleaned = cleaned.replace("kesopanasan", "kesopanan")
        if "ketidaksopanan" in cleaned or "impolite" in cleaned:
            return "Ketidaksopanan"
        if "kesopanan" in cleaned or "polite" in cleaned or cleaned == "sopan":
            return "Kesopanan"

    if fallback_code in TAXONOMY_BY_CODE:
        return TAXONOMY_BY_CODE[fallback_code].main_category

    return "Ketidaksopanan"


def resolve_category(
    code: int | str | None = None,
    name: str | None = None,
) -> TaxonomyCategory | None:
    if code is not None and str(code).strip() != "":
        raw_code = str(code).strip()
        match = re.search(r"\b(1[01]|[1-9])\b", raw_code)
        if match:
            parsed = int(match.group(1))
            if parsed in TAXONOMY_BY_CODE:
                return TAXONOMY_BY_CODE[parsed]

    if name is not None and str(name).strip() != "":
        cleaned = re.sub(r"\s+", " ", str(name).strip().lower())
        cleaned = cleaned.replace("ketidaksopanasan", "ketidaksopanan")
        cleaned = cleaned.replace("kesopanasan", "kesopanan")
        cleaned = re.sub(r"^\d+\s*[-=.:)]\s*", "", cleaned)

        if cleaned in CATEGORY_ALIASES:
            return TAXONOMY_BY_CODE[CATEGORY_ALIASES[cleaned]]

        for alias, mapped_code in CATEGORY_ALIASES.items():
            if len(alias) > 3 and alias in cleaned:
                return TAXONOMY_BY_CODE[mapped_code]

    return None


def get_category_by_code(code: int) -> TaxonomyCategory:
    if code not in TAXONOMY_BY_CODE:
        raise ValueError(f"Kode kategori tidak valid: {code}. Wajib antara 1 sampai 11.")
    return TAXONOMY_BY_CODE[code]
