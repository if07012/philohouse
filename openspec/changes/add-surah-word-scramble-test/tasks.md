# Tasks

## 1. Words fetching and cache

- [ ] 1.1 Add `fetchAyahWords(surah, ayah)` beside `fetchAyahByReference` in `app/remember/page.tsx`, calling `https://api.quran.com/api/v4/verses/by_key/{surah}:{ayah}?words=true&word_fields=text_indopak`, keeping only `char_type_name === 'word'`, and returning `text_indopak` in `position` order plus `verse.id` for audio; verify `1:1` returns 4 words and `2:255` returns 50 words in IndoPak script.
- [ ] 1.2 Add an in-memory `ayahWordsMemoryCache` plus localStorage key `remember-ayah-words-cache-v1` mirroring the existing ayah cache; verify a second call for the same reference performs no network request (Network tab shows one request).
- [ ] 1.3 Surface a per-ayah error when the endpoint returns non-OK or no word entries, and keep Submit disabled; verify by temporarily pointing the helper at a bad URL and confirming the error line and disabled Submit.

## 2. Scramble state model

- [ ] 2.1 Add the mode state (`mode: 'question' | 'scramble' | 'order'`), a single-surah selector, and `scrambleAyahs` state keyed by ayah number; verify all three modes render and switching modes returns to the default `Question` behavior on reload.
- [ ] 2.2 Build the per-ayah state lazily on first view — `solution` from `verse.words[].text_indopak`, `tokens` `{ uid, text }` shuffled with Fisher–Yates (rotate by one if the shuffle equals the solution and word count > 1), and an empty `slot`; verify bank order differs from solution order for a multi-word ayah and that revisiting the ayah keeps the same bank order.
- [ ] 2.3 Implement tap-to-add (bank → slot, removing from bank) and tap-to-remove (slot → bank) using token `uid`, playing the current ayah on each tap; verify on an ayah with a duplicated word that two identical chips can be placed and removed separately and that both directions play audio.
- [ ] 2.4 Make each chip `draggable`, with a shared `insertTokenAt`/`removeToken` path used by both tap and drop, and play the current ayah's recitation on every drop; verify dragging a bank word onto a slot position inserts it there, dragging inside the slot reorders without losing words, dragging a slot word onto the bank returns it, and each drop plays audio once.
- [ ] 2.5 Confirm drag never breaks the wrong-hold logic: dragging while a wrong answer is held must clear the hold the same way tapping does; verify the reset timer is cancelled and no stale mismatch highlight remains.

## 3. Check and reveal

- [ ] 3.1 Implement Submit with `slot.length === solution.length` gating and position-by-position comparison; verify a correct assembly marks every index green and locks the ayah, and a wrong assembly highlights mismatched positions in red without revealing the solution.
- [ ] 3.2 Hold a wrong answer for `WRONG_RESET_MS = 10000`, then clear the slot while keeping the original token shuffle; add a Reset-now button that clears immediately and cancels the timer. Verify the hold expires on its own, Reset works during the hold, and the same scramble reappears after either. Share this submit/hold/reset helper with `Urutan Ayat`.
- [ ] 3.3 Gate Next on `isCorrect` for the current ayah and leave Previous ungated; verify Next is disabled before a correct answer, enabled immediately after, and that forward movement cannot pass an incorrect ayah while Previous returns to a completed ayah with its result intact.
- [ ] 3.4 Render Previous/Next across all ayahs of the surah without losing assembled answers on other ayahs; verify navigating away and back preserves bank and slot state and cancels a pending wrong-reset timer.

## 4. Audio

- [ ] 4.1 On any submit (correct or wrong), resolve the ayah's global number via `fetchAyahByReference('${surah}:${ayah}')` and play `getAlafasyAudioUrl(number)` through the existing `questionAudioRef`; verify audio starts once per submit, plays on a wrong answer too, and does not restart on re-render.
- [ ] 4.2 Add a Replay control that resets `currentTime` to 0 and plays; verify Replay restarts the same ayah after either a correct or a wrong submit.
- [ ] 4.3 Stop playback when the ayah changes, when the mode switches, or when the test is left; verify no audio overlaps when submitting ayah n then immediately submitting ayah n+1.

## 5. Surah result and Telegram

- [ ] 5.1 Summarize the run as total / correct ayahs from `scrambleAyahs` and send it once via the existing `/api/telegram/send` path when the final ayah is answered correctly, including the surah name; verify exactly one message is produced per completed run and that a retry after reopening the same run sends nothing new.
- [ ] 5.2 Verify the existing `Question` mode still sends its result unchanged and that switching modes does not cross-trigger either summary.

## 6. Ayah-order mode (Urutan Ayat)

- [ ] 6.1 Add the third mode and surah/start/end selectors; verify selecting `Urutan Ayat` shows the range inputs and a start > end selection produces the same set as end > start.
- [ ] 6.2 Add `fetchAyahRange(surah, start, end)` using `https://api.quran.com/api/v4/verses/by_chapter/{surah}?fields=text_indopak&per_page=286` and slicing the range; verify `112` returns 4 IndoPak ayahs and a mid-surah range returns only those ayahs.
- [ ] 6.3 Build a shuffled ayah bank and slot reusing the token tap/drag path; verify the bank order differs from the source order, dragging reorders, and tapping returns an ayah to the bank.
- [ ] 6.4 Reuse the submit/hold/reset logic for the ayah sequence: correct locks green, wrong highlights mismatches for 10s with Reset-now, then restores the same shuffle; verify audio plays the range's first ayah on submit, and that clicking or dragging any ayah plays that ayah's recitation.
- [ ] 6.5 Verify the three modes do not share stale state: switching away and back does not leak a held wrong answer, pending reset timer, or audio between modes.
- [ ] 6.6 On every wrong submit, send a Telegram message immediately with the surah, range, attempt number, and each wrong position showing the placed ayah versus the ayah that belongs there; verify one message per wrong attempt.
- [ ] 6.7 Count wrong submits as attempts and send one Telegram summary on the first correct submit (surah, range, ayah count, attempts, and a per-ayah list of how many wrong attempts misplaced each ayah, sorted by count); verify a correct answer sends exactly one message, and changing the range resets the counters so a new run can send again.

## 7. Integration check

- [ ] 7.1 Run `npx tsc --noEmit` and `npx eslint app/remember/page.tsx` clean, then exercise all three modes in `npm run dev`: `Susun Ayat` on 112 (Next locked until each ayah is correct, wrong submit red-highlights then auto-resets after 10s or via Reset now, audio on submit and Replay, one Telegram summary when the surah completes), and `Urutan Ayat` on 112:1–4 (bank differs from source, drag reorder works, submit plays the first ayah, wrong resets, correct locks green).
