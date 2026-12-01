# Vocabulary and image sources

## Size and pair coverage

The app includes **3,997 rows**: 997 carried over from the starter vocabulary and 3,000 added English headwords with Russian and Fusha Arabic fields. Pair counts below are the number of rows that have text in both language fields. Counts are directional because the same row supports either direction.

| Language pair | Cards |
| --- | ---: |
| Egyptian Arabic ↔ Russian | 1,203 |
| Egyptian Arabic ↔ English | 1,203 |
| Egyptian Arabic ↔ Fusha Arabic | 384 |
| Egyptian Arabic ↔ Tajik | 227 |
| Egyptian Arabic ↔ Uzbek | 183 |
| Fusha Arabic ↔ Russian | 3,178 |
| Fusha Arabic ↔ English | 3,178 |
| Fusha Arabic ↔ Tajik | 676 |
| Fusha Arabic ↔ Uzbek | 639 |
| Russian ↔ English | 3,997 |
| Russian ↔ Tajik | 680 |
| Russian ↔ Uzbek | 642 |
| Tajik ↔ Uzbek | 380 |

The app allows the family to select any source and target language, but it only presents rows with both translations. The counts above are therefore more useful than claiming that all 3,997 words are available for every pair.

## Vocabulary sources

- The 997 starter records are preserved in `tools/source-data/data-original.js` and remain the Egyptian Arabic learning seed.
- Added English–Arabic and English–Russian translations use the bilingual dictionaries from Facebook AI Research’s MUSE project: [MUSE repository](https://github.com/facebookresearch/MUSE). The MUSE repository supplies ground-truth bilingual dictionaries, and its included license is **CC BY-NC 4.0**. The added 3,000 entries were selected from a high-frequency English list, normalized with `wordfreq` and `pymorphy3`, and paired with a single dictionary equivalent. Some are ambiguous or need correction; they have not been individually reviewed.
- Tajik, Uzbek, and Egyptian Arabic entries use the relevant English glosses from the [Wiktionary Dictionaries collection](https://github.com/Vuizur/Wiktionary-Dictionaries). The collection’s dictionary data is derived from Wiktionary; retain its attribution and **CC BY-SA 3.0 / GFDL** notice when redistributing.
- `tools/expand_vocab.py` records how the current build was assembled. It keeps one likely translation per field; it is not a substitute for an editor reviewing natural usage, gender, register, or context.

MUSE describes its dictionaries as ground-truth bilingual lexicons and lists up to 100,000 word pairs per dictionary. See the [MUSE repository](https://github.com/facebookresearch/MUSE) and [included license](https://github.com/facebookresearch/MUSE/blob/main/LICENSE) for details.

The [Wiktionary Dictionaries collection](https://github.com/Vuizur/Wiktionary-Dictionaries) is derived from Wiktionary content; see the [Wiktionary licensing summary](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) for CC BY-SA 3.0 and GFDL terms.

## Images

- The app searches Wikimedia Commons for a relevant photo using the card’s English headword or a translation.
- When the Commons record provides metadata, the card displays a link with the file title, creator, and license.
- Photos are fetched as the learner opens image cards. They are **not bundled for all 3,997 words** in this upload. Press **Download pictures for offline use** while online to save the found images for the selected pair in the service-worker cache.
- A set of small, original SVG-style drawings is embedded in `app.js` as a fallback. These appear when no Commons result is available or the device is offline before the photo was cached.

Image search is automatic and has not been manually approved card by card. A Commons result can be imperfect; use its attribution link to review or replace a picture when needed.
