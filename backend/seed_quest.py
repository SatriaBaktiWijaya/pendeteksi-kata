"""
Seeder bank soal Paralinguistic Quest (20 soal awal: 10 Emoji & 10 Capslock)
dengan status 'approved' untuk riset Ilmu Komunikasi Telkom University.

Cara pakai:
    python seed_quest.py
"""

from app.database import SessionLocal, init_db
from app.models import QuestQuestion

INITIAL_QUEST_QUESTIONS: list[tuple[str, str]] = [
    # 10 Soal Paralinguistik Emoji
    ("emoji", "Baik Pak, revisinya sudah saya kerjakan 👍"),
    ("emoji", "Oh gitu ya, bagus deh kalau menurut kamu udah maksimal 🙃"),
    ("emoji", "Terima kasih banyak ya kak sudah dibantu 🙏😊"),
    ("emoji", "Wah keren banget presentasinya, sampai aku ngantuk 😴👏"),
    ("emoji", "Maaf ya telat balas, tadi masih di jalan 🙏"),
    ("emoji", "Iya terserah kamu aja deh, aku ikut aja 🙂"),
    ("emoji", "Boleh minta tolong kirim file-nya sekarang gak? 😬"),
    ("emoji", "Selamat ya atas kelulusannya, keren banget! 🎉🔥"),
    ("emoji", "Hahaha lucu banget sih argumen kamu 🤡"),
    ("emoji", "Oke sip, noted ya 👌"),
    # 10 Soal Paralinguistik Capslock
    ("capslock", "TOLONG DONG DIBACA LAGI PENGUMUMANNYA SEBELUM NANYA!"),
    ("capslock", "KEREN BANGET PRESENTASINYA HARI INI, BANGGA SAMA TIM KITA!"),
    ("capslock", "KENAPA BARU DIKABARIN SEKARANG SIH, KAN DEADLINE-NYA BESOK?"),
    ("capslock", "MAKASIH BANYAK YA BUAT SEMUA YANG UDAH BANTU ACARA INI!"),
    ("capslock", "SAYA SUDAH BILANG BERKALI-KALI, JANGAN ASAL UBAH DATA."),
    ("capslock", "SELAMAT ULANG TAHUN YA, SEMOGA SUKSES SELALU!"),
    ("capslock", "BISA GAK SIH KERJANYA LEBIH CEPAT DIKIT?"),
    ("capslock", "MOHON MAAF SEBELUMNYA, SAYA TIDAK SETUJU DENGAN KEPUTUSAN INI."),
    ("capslock", "WAH HEBAT BANGET YA, DATANG TELAT TAPI LANGSUNG PROTES."),
    ("capslock", "SEMANGAT TERUS SKRIPSINYA, PASTI BISA LULUS TEPAT WAKTU!"),
]


def seed_quest_questions() -> tuple[int, int]:
    init_db()
    inserted = 0
    skipped = 0

    with SessionLocal() as db:
        for category, text in INITIAL_QUEST_QUESTIONS:
            existing = (
                db.query(QuestQuestion)
                .filter(
                    QuestQuestion.category == category,
                    QuestQuestion.question_text == text,
                )
                .first()
            )
            if existing:
                skipped += 1
                continue

            db.add(
                QuestQuestion(
                    category=category,
                    question_text=text,
                    status="approved",
                    submitted_by="Tim Riset Telkom University",
                )
            )
            inserted += 1

        db.commit()

    return inserted, skipped


if __name__ == "__main__":
    created, already_exists = seed_quest_questions()
    print(f"[OK] Paralinguistic Quest seeded -> inserted={created}, skipped={already_exists}")
