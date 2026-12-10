# Proposal

## Why

The current `/remember` quiz only tests ayah *ordering knowledge between* ayahs ("choose the next ayah text" among four options). It never asks the memorizer to reconstruct the ayah itself, which is what real memorization requires. A per-surah mode where the ayah's own words are scrambled and must be reassembled tests recall word-for-word, exposes the exact words that break the memorized chain, and is far closer to how tahfiz is actually tested.

## What Changes

- Add a **Mode** selector on `/remember` with three options: existing `Question` mode (option-picking quiz), `Susun Ayat` (per-surah word-scramble), and `Urutan Ayat` (ayah-order test).
- In `Urutan Ayat` mode, the user picks a surah plus a start and end ayah, and the ayahs in that range are shuffled; the user orders the whole ayahs into the correct sequence, using the same check-and-hold behavior as the word test.
- In `Susun Ayat` mode, the user picks one surah (not a range) and the test walks every ayah of that surah **one ayah per screen**, in order from ayah 1 to the last ayah. Next stays locked until the current ayah's word order is correct, so the whole surah is completed from beginning to end; Previous stays available to revisit already completed ayahs.
- Each screen shows an **empty ayah slot** (a drop-free ordered word list) and, below it, the ayah's words **shuffled from the IndoPak word endpoint** (`https://api.quran.com/api/v4/verses/by_key/{surah}:{ayah}?words=true&word_fields=text_indopak` → `verse.words[].text_indopak`), rendered in IndoPak script.
- Tapping or dragging a word places it in the slot; tapping a word already in the slot returns it to the bank, and dragging can insert at a position, reorder, or drag back to the bank. Words carry their position so a word appearing twice in an ayah can be placed twice.
- A **Submit** action checks the assembled order against the source order. A correct order is highlighted green, locks the ayah, and plays its **audio** (Alafasy CDN, same `getAlafasyAudioUrl` path already used by `/remember`) with a Replay button. A wrong order resets the answer — every word goes back to the shuffled bank and the user must order the ayah again; no reveal happens.
- The surah is complete only when every ayah was answered correctly; that completion sends the existing Telegram result summary (total / correct ayahs).

## Capabilities

### New Capabilities

- `remember/surah-word-scramble`: `/remember` gains a mode selector, and the per-surah memorization test that fetches an ayah's words, shuffles them, lets the user reassemble the ayah, checks the result, and plays the ayah audio on reveal.

### Modified Capabilities

None. No existing specs are present in this project, so the current option-picking quiz is not specced separately; this change only adds it as the default mode alongside the new one.

## Impact

- `app/remember/page.tsx`: mode state, surah-level test state, new render branch for the scramble UI, shared audio ref behavior.
- New client helper module for ummahapi words fetching with caching (mirrors existing `fetchAyahByReference` cache approach).
- Network dependency: `api.quran.com` (new) alongside existing `api.alquran.cloud` and `cdn.islamic.network`.
- No API routes, DB, auth, or dependency changes.
