# Duo V3

Family language-learning PWA for iPhone and desktop. The app shell, vocabulary, settings, name, and learning progress are stored on the device. After the first online visit, the service worker keeps the main app files available offline.

## Publish to the new GitHub repository

1. Open the new `duo-v3` repository. Keep the V2 repository separate.
2. Upload the contents of this folder to the repository root, including `index.html`, `app.js`, `data.js`, `locales.js`, both CSS files, the manifest, service worker, and both icons. Keep the `tools` folder and `DATA_SOURCES.md` for the vocabulary source notes.
3. In the repository, open **Settings → Pages** and publish from the `main` branch and `/ (root)`.
4. The expected page address is `https://bc6c682zyw-hub.github.io/duo-v3/`.
5. Open the page once while online, then use Safari’s **Share → Add to Home Screen** on iPhone.

The first visit needs an internet connection so the app shell can be cached. The app’s quiz, dictionary, settings, name, and progress work offline after that. Photos are loaded from Wikimedia Commons when online; use **Download pictures for offline use** on the home page to cache the photos found for the selected pair. The app also has local drawn illustrations as an offline fallback. iPhone speech uses the voices available in iOS; Arabic voices may need to be downloaded in iOS settings for offline speech.

## What is included

- UI language buttons for Russian, English, Tajik, Uzbek, Egyptian Arabic, and Fusha Arabic.
- Independent source and answer language selectors for Egyptian Arabic, Fusha Arabic, Russian, English, Tajik, and Uzbek.
- Quiz with four answers. The source text is spoken once when a card opens. Correct answers advance automatically; a wrong answer stays on the card until the learner moves on.
- Quick study with one answer per card and forty sets of 100 cards. Sets overlap when the selected language pair has fewer than 4,000 distinct entries.
- Picture dictionary, Matching 5×5, mistakes, and local progress.
- Saudi-green styling and light/dark themes. The name prompt and progress stay in this browser on this device; they are not sent to an account or email.
- Telegram link: https://t.me/duov3

## Vocabulary and translations

`data.js` contains 3,997 rows: the 997-card V2 starter set plus 3,000 added entries. The available card count depends on the selected language pair; the app displays that count. See [DATA_SOURCES.md](./DATA_SOURCES.md) for pair coverage and source notes. Dictionary translations are automated source selections, not a human-reviewed teaching dictionary, so review wording before treating every entry as authoritative.

The optional builder is `tools/expand_vocab.py`. It rebuilds `data.js` from the preserved starter file and source dictionaries in `tools/source-data/`. Python packages: `wordfreq` and `pymorphy3`.
