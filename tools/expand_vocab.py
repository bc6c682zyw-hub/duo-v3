#!/usr/bin/env python3
"""Build the static Duo V3 dictionary from the bundled v2 seed plus open lexicons.

One-time build helper only; the app itself runs from static files and does not
need Python. Sources and notices are documented in DATA_SOURCES.md.
"""
from __future__ import annotations

import html
import json
import re
from collections import defaultdict
from pathlib import Path
from urllib.request import Request, urlopen

from pymorphy3 import MorphAnalyzer
from wordfreq import top_n_list, zipf_frequency

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "tools" / "source-data"
SOURCES.mkdir(parents=True, exist_ok=True)

URLS = {
    "en-ar.txt": "https://dl.fbaipublicfiles.com/arrival/dictionaries/en-ar.txt",
    "en-ru.txt": "https://dl.fbaipublicfiles.com/arrival/dictionaries/en-ru.txt",
    "tajik.tsv": "https://raw.githubusercontent.com/Vuizur/Wiktionary-Dictionaries/master/Tajik-English%20Wiktionary%20dictionary.tsv",
    "uzbek.tsv": "https://raw.githubusercontent.com/Vuizur/Wiktionary-Dictionaries/master/Uzbek-English%20Wiktionary%20dictionary.tsv",
    "egyptian.tsv": "https://raw.githubusercontent.com/Vuizur/Wiktionary-Dictionaries/master/Egyptian%20Arabic-English%20Wiktionary%20dictionary.tsv",
}


def download(name: str, url: str) -> Path:
    path = SOURCES / name
    if not path.exists():
        request = Request(url, headers={"User-Agent": "DuoV3-dictionary-builder/1.0"})
        with urlopen(request, timeout=60) as response:
            path.write_bytes(response.read())
    return path


def parse_pairs(path: Path, separator: str):
    result = defaultdict(list)
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        fields = line.split(separator, 1)
        if len(fields) == 2:
            source, target = fields[0].strip(), fields[1].strip()
            if source and target:
                result[source.lower()].append(target)
    return result


def arabic_choice(candidates: list[str]) -> str:
    dialect = {"ده", "دي", "دا", "بتاع", "بتاعة", "عايز", "عايزة", "مش", "فين", "كده", "عشان", "دلوقتي", "أوي", "رحت", "مفيش"}
    clean = []
    for raw in candidates:
        value = re.sub(r"[\u064b-\u065f\u0670]", "", raw).strip()
        if not re.search(r"[\u0600-\u06ff]", value) or value.lower() in dialect:
            continue
        if re.fullmatch(r"[a-zA-Z]+", value):
            continue
        clean.append(value)
    if not clean:
        return ""
    # Prefer a bare lemma and ordinary dictionary form; the Arabic data is a
    # general Arabic lexicon, so known Egyptian colloquialisms are filtered.
    def score(value: str) -> float:
        normal = re.sub(r"^ال", "", value)
        score = zipf_frequency(normal, "ar")
        if value.startswith("ال"):
            score -= 0.28
        if value.endswith("ة") and any(other == value[:-1] for other in clean):
            score -= 0.45
        if " " in value:
            score -= 0.25
        return score
    return max(dict.fromkeys(clean), key=score)


def russian_choice(candidates: list[str], morph: MorphAnalyzer) -> str:
    good = []
    for raw in candidates:
        value = raw.strip()
        if not re.search(r"[а-яёА-ЯЁ]", value):
            continue
        parsed = morph.parse(value.lower())[0]
        lemma = parsed.normal_form
        if not re.search(r"[а-яё]", lemma):
            continue
        # Avoid fragments that are clearly not the Russian translation.
        if len(lemma) == 1:
            continue
        good.append(lemma)
    if not good:
        return ""
    return max(dict.fromkeys(good), key=lambda value: zipf_frequency(value, "ru"))


def wikt_english_map(path: Path, language: str) -> dict[str, str]:
    out = {}
    forbidden = {"name", "proper noun", "character", "symbol", "root", "punct", "letter", "abbreviation"}
    common = set(top_n_list("en", 16000))
    stop = {"a", "an", "the", "to", "of", "in", "on", "at", "for", "and", "or", "with", "from", "by", "as", "is", "be", "one", "someone", "something"}
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        fields = line.split("\t", 1)
        if len(fields) != 2:
            continue
        heads = [part.strip() for part in fields[0].split("|") if part.strip()]
        head = next((part for part in heads if re.search(r"[А-Яа-яЁёҒғӢӣҚқӮӯҲҳҶҷ]", part)), "") if language == "tg" else ""
        if language == "uz":
            head = next((part for part in heads if re.search(r"[A-Za-zʻʼ‘’ʻ]", part)), "")
        if language == "ar":
            head = next((part for part in heads if re.search(r"[\u0600-\u06ff]", part)), "")
        head = head or (heads[0] if heads else "")
        body = fields[1]
        if not head or any(f"<i>{kind}</i>" in body.lower() for kind in forbidden):
            continue
        if language == "ar" and not re.search(r"[\u0600-\u06ff]", head):
            continue
        if language == "tg" and not re.search(r"[А-Яа-яЁёҒғӢӣҚқӮӯҲҳҶҷ]", head):
            continue
        if language == "uz" and not re.search(r"[A-Za-zʻʼ‘’]", head):
            continue
        senses = re.findall(r"<li>(.*?)</li>", body)
        for raw_sense in senses:
            sense = html.unescape(re.sub(r"<[^>]*>", " ", raw_sense))
            sense = re.sub(r"\([^)]*\)", " ", sense)
            sense = re.sub(r"\s+", " ", sense).strip(" .;,:-")
            # Wiktionary lists alternative English equivalents in the first
            # gloss. Keep a single common headword; do not copy full prose.
            for fragment in re.split(r"[;,/]", sense):
                candidate = fragment.strip().lower()
                candidate = re.sub(r"^(?:a|an|the|to)\s+", "", candidate)
                if candidate in stop:
                    continue
                if candidate in common and re.fullmatch(r"[a-z]+(?:[-'][a-z]+)?", candidate):
                    out.setdefault(candidate, head)
                    break
    return out


def inflect_phrase(phrase: str, case: str, morph: MorphAnalyzer) -> str:
    words = phrase.split()
    changed = []
    for word in words:
        parsed = morph.parse(word.lower())[0]
        if parsed.tag.POS in {"NOUN", "ADJF", "PRTF", "NUMR"}:
            inflected = parsed.inflect({case})
            changed.append(inflected.word if inflected else word)
        else:
            changed.append(word)
    return " ".join(changed)


LOCATIVE = {
    "дом": "дома", "квартира": "в квартире", "комната": "в комнате",
    "гостиная; зал": "в гостиной / зале", "кухня": "на кухне",
    "ванная; туалет": "в ванной / туалете", "больница": "в больнице",
    "работа; на работе": "на работе", "университет": "в университете",
    "школа": "в школе", "мечеть": "в мечети", "рынок": "на рынке",
    "магазин": "в магазине", "ресторан": "в ресторане", "станция": "на станции",
    "аэропорт": "в аэропорту", "страна; родной город": "в своей стране / дома",
    "город": "в городе", "метро": "в метро", "поезд": "в поезде",
}
DESTINATION = {
    "дом": "домой", "квартира": "в квартиру", "комната": "в комнату",
    "гостиная; зал": "в гостиную / зал", "кухня": "на кухню",
    "ванная; туалет": "в ванную / туалет", "больница": "в больницу",
    "работа; на работе": "на работу", "университет": "в университет",
    "школа": "в школу", "мечеть": "в мечеть", "рынок": "на рынок",
    "магазин": "в магазин", "ресторан": "в ресторан", "станция": "на станцию",
    "аэропорт": "в аэропорт", "страна; родной город": "домой / в свою страну",
    "город": "в город", "метро": "в метро", "поезд": "на поезд",
}

FEMALE_RU = {
    "я (жен.)": ["Я рада", "Я расстроена", "Я боюсь", "Я волнуюсь", "Я устала", "Мне удобно", "Я счастлива", "Я расстроена", "Я голодна", "Я понимаю", "Я жду", "Я иду", "Я иду сюда; сейчас приду", "Я сижу", "Я сплю", "Я красивая", "Я красивая", "У меня всё хорошо", "Я плохо себя чувствую", "Я взрослая"],
    "ты (жен.)": ["Ты рада?", "Ты расстроена?", "Ты боишься?", "Ты волнуешься?", "Ты устала?", "Тебе удобно?", "Ты рада?", "Ты расстроена?", "Ты голодна?", "Ты понимаешь?", "Ты ждёшь?", "Ты идёшь / едешь?", "Ты идёшь сюда?", "Ты сидишь?", "Ты спишь?", "Ты красивая?", "Ты красивая?", "У тебя всё хорошо?", "Ты плохо себя чувствуешь?", "Ты взрослая?"],
}
NEGATIVE_RU = ["Я не рада", "Я не расстроена", "Я не боюсь", "Я не волнуюсь", "Я не устала", "Мне неудобно", "Я не счастлива", "Я не расстроена", "Я не голодна", "Я не понимаю", "Я не жду", "Я не иду", "Я не иду сюда", "Я не сижу", "Я не сплю", "Я не красивая", "Я не красивая", "У меня не всё хорошо", "Я хорошо себя чувствую", "Я не взрослая"]
VERY_RU = ["Очень рада", "Очень расстроена", "Очень боюсь", "Очень волнуюсь", "Очень устала", "Мне очень удобно", "Очень счастлива", "Очень расстроена", "Очень голодна", "Хорошо понимаю", "Долго жду", "Быстро иду", "Уже иду", "Долго сижу", "Крепко сплю", "Очень красивая", "Очень красивая", "Очень хорошо", "Очень плохо", "Очень большая"]


def fix_seed_translation(item: dict, morph: MorphAnalyzer) -> None:
    value = (item.get("r") or "").strip()
    low = value.lower()
    m = re.fullmatch(r"где:\s*(.+?)(\?)?", value, re.I)
    if m:
        item["r"] = "Где " + m.group(1).split(";")[0].strip().rstrip("?") + ("?" if m.group(2) or "?" in value else "")
        return
    m = re.fullmatch(r"у меня есть:\s*(.+)", value, re.I)
    if m:
        item["r"] = "У меня есть " + m.group(1).split(";")[0].strip()
        return
    m = re.fullmatch(r"нет:\s*(.+)", value, re.I)
    if m:
        item["r"] = "Нет " + inflect_phrase(m.group(1).split(";")[0].strip(), "gent", morph)
        return
    m = re.fullmatch(r"я хочу(?: \(жен\.\))?:\s*(.+)", value, re.I)
    if m:
        item["r"] = "Я хочу " + inflect_phrase(m.group(1).split(";")[0].strip(), "accs", morph)
        return
    m = re.fullmatch(r"я нахожусь:\s*(.+)", value, re.I)
    if m:
        place = m.group(1).strip()
        item["r"] = "Я " + LOCATIVE.get(place, "в " + inflect_phrase(place.split(";")[0], "loct", morph))
        return
    m = re.fullmatch(r"ты находишься:\s*(.+?)\?", value, re.I)
    if m:
        place = m.group(1).strip()
        item["r"] = "Ты " + LOCATIVE.get(place, "в " + inflect_phrase(place.split(";")[0], "loct", morph)) + "?"
        return
    m = re.fullmatch(r"я направляюсь(?: \(жен\.\))?:\s*(.+)", value, re.I)
    if m:
        place = m.group(1).strip()
        item["r"] = "Я иду " + DESTINATION.get(place, "в " + inflect_phrase(place.split(";")[0], "accs", morph))
        return
    for prefix, answers in FEMALE_RU.items():
        if low.startswith(prefix + ":"):
            index = item["id"] - (796 if prefix == "ты (жен.)" else 776)
            item["r"] = answers[index] if 0 <= index < len(answers) else value
            return
    if low.startswith("не:"):
        index = item["id"] - 816
        if 0 <= index < len(NEGATIVE_RU):
            item["r"] = NEGATIVE_RU[index]
            return
    if low.startswith("очень:"):
        index = item["id"] - 836
        if 0 <= index < len(VERY_RU):
            item["r"] = VERY_RU[index]
            return
    for prefix in ("возьми:", "принеси:", "положи:", "оставь:"):
        if low.startswith(prefix):
            noun = value.split(":", 1)[1].split(";")[0].strip()
            verb = prefix[:-1].capitalize()
            item["r"] = verb + " " + inflect_phrase(noun, "accs", morph)
            return


def main():
    morph = MorphAnalyzer()
    for name, url in URLS.items():
        download(name, url)
    seed_path = SOURCES / "data-original.js"
    if not seed_path.exists():
        seed_path = ROOT / "data-original.js"
    if not seed_path.exists():
        raise FileNotFoundError("Keep the original 997-card file as data-original.js before rebuilding.")
    raw = seed_path.read_text(encoding="utf-8")
    seed = json.loads(raw[raw.find("["):raw.rfind("]") + 1])
    for item in seed:
        fix_seed_translation(item, morph)
        if item["id"] == 90:
            item["v"] = "عِيلَة"
            item["l"] = "ʿēla"

    en_ar = parse_pairs(SOURCES / "en-ar.txt", "\t")
    en_ru = parse_pairs(SOURCES / "en-ru.txt", " ")
    tg_map = wikt_english_map(SOURCES / "tajik.tsv", "tg")
    uz_map = wikt_english_map(SOURCES / "uzbek.tsv", "uz")
    arz_map = wikt_english_map(SOURCES / "egyptian.tsv", "ar")

    # Carefully corrected high-frequency entries where a dictionary's first
    # alternative is a different sense or an inflected/contextual form.
    corrections = {
        "family": ("عائلة", "семья"), "water": ("ماء", "вода"), "head": ("رأس", "голова"),
        "house": ("منزل", "дом"), "home": ("منزل", "дом"), "book": ("كتاب", "книга"),
        "market": ("سوق", "рынок"), "kitchen": ("مطبخ", "кухня"), "food": ("طعام", "еда"),
        "mother": ("أم", "мать"), "father": ("أب", "отец"), "brother": ("أخ", "брат"),
        "sister": ("أخت", "сестра"), "friend": ("صديق", "друг"), "car": ("سيارة", "машина"),
        "money": ("مال", "деньги"), "time": ("وقت", "время"), "day": ("يوم", "день"),
        "night": ("ليل", "ночь"), "small": ("صغير", "маленький"), "big": ("كبير", "большой"),
        "good": ("جيد", "хороший"), "bad": ("سيئ", "плохой"), "eat": ("يأكل", "есть"),
        "drink": ("يشرب", "пить"), "bread": ("خبز", "хлеб"), "cheese": ("جبن", "сыр"),
        "coffee": ("قهوة", "кофе"), "tea": ("شاي", "чай"), "milk": ("حليب", "молоко"),
        "fish": ("سمك", "рыба"), "apple": ("تفاحة", "яблоко"), "phone": ("هاتف", "телефон"),
        "door": ("باب", "дверь"), "window": ("نافذة", "окно"), "bed": ("سرير", "кровать"),
        "table": ("طاولة", "стол"), "chair": ("كرسي", "стул"), "school": ("مدرسة", "школа"),
        "hospital": ("مستشفى", "больница"), "doctor": ("طبيب", "врач"), "mosque": ("مسجد", "мечеть"),
        "family": ("عائلة", "семья"), "speak": ("يتكلم", "говорить"), "work": ("عمل", "работа"),
        "happy": ("سعيد", "счастливый"), "love": ("حب", "любовь"), "where": ("أين", "где"),
        "when": ("متى", "когда"), "why": ("لماذا", "почему"), "who": ("من", "кто"),
        "what": ("ماذا", "что"), "yes": ("نعم", "да"), "no": ("لا", "нет"),
    }
    for item in seed:
        word = (item.get("e") or "").strip().lower()
        if re.fullmatch(r"[a-z]+", word):
            pair = corrections.get(word)
            item["arb"] = pair[0] if pair else arabic_choice(en_ar.get(word, []))
            item["tg"] = tg_map.get(word, "")
            item["uz"] = uz_map.get(word, "")
    frequency = top_n_list("en", 12000)
    used = set()
    for item in seed:
        term = (item.get("e") or "").strip().lower()
        if re.fullmatch(r"[a-z]+", term):
            used.add(term)
    added = []
    for word in frequency:
        if len(added) >= 3000:
            break
        if not re.fullmatch(r"[a-z]+", word) or len(word) < 2 or word in used:
            continue
        arabic = arabic_choice(en_ar.get(word, []))
        russian = russian_choice(en_ru.get(word, []), morph)
        if word in corrections:
            arabic, russian = corrections[word]
        if not arabic or not russian:
            continue
        row = {
            "id": 997 + len(added), "v": arz_map.get(word, ""), "w": arz_map.get(word, ""), "l": "",
            "r": russian, "e": word, "arb": arabic, "tg": tg_map.get(word, ""),
            "uz": uz_map.get(word, ""), "arz": arz_map.get(word, ""), "origin": "standard",
        }
        # For a Wiktionary Egyptian entry, retain the Arabic spelling as spoken
        # Egyptian and keep the original MUSE Fusha value separately.
        if row["arz"]:
            row["v"] = row["arz"]
            row["w"] = row["arz"]
            row["l"] = ""
        added.append(row)
        used.add(word)

    if len(added) < 3000:
        raise RuntimeError(f"Only built {len(added)} entries; refusing to publish a short expansion.")
    result = seed + added
    (ROOT / "data.js").write_text("window.APP_DATA=" + json.dumps(result, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"Built {len(result)} entries ({len(seed)} source cards + {len(added)} added cards).")
    print("Pair coverage:")
    fields = {"arz": ("w", "arz"), "arb": ("arb",), "ru": ("r",), "en": ("e",), "tg": ("tg",), "uz": ("uz",)}
    for a in fields:
        for b in fields:
            if a == b:
                continue
            total = sum(bool(any(row.get(field) for field in fields[a]) and any(row.get(field) for field in fields[b])) for row in result)
            print(f"  {a} → {b}: {total}")


if __name__ == "__main__":
    main()
