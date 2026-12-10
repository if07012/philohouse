# Design

## Context

`app/remember/page.tsx` is a single client component. It already owns:

- `SURAH_OPTIONS` (surah id, name, totalAyah) — sufficient to scope a whole surah.
- `fetchAyahByReference(reference)` — alquran.cloud lookup with in-memory + localStorage caching; returns `{ number (global 1–6236), numberInSurah, text, surah }`.
- `getAlafasyAudioUrl(globalNumber)` + `questionAudioRef` — one audio element at a time; replaced/stopped by renders keyed on the active question.

That means per-surah scope, ayah text, and audio already have the primitives they need. The only missing inputs are the ayah's individual words and their source order.

See `proposal.md` for motivation and `specs/remember/surah-word-scramble/spec.md` for required behavior.

## Goals / Non-Goals

**Goals:**

- Add the scramble test without altering the existing `Question` mode's behavior.
- Reuse existing cache and audio patterns so the new mode doesn't introduce a second audio pipeline or a new caching scheme.
- Work per ayah: one fetch for words, one check, one audio.

**Non-Goals:**

- Drag-and-drop via native HTML5 `draggable` on the same token buttons: tap still appends/removes, and `dragstart`/`drop` let the user insert at a slot position, reorder inside the slot, or drag back to the bank. Drag data is just the token `uid`, so no drag library is added.
- Offline support for ummahapi words.
- Reworking the Telegram result message format.
- Any server route: the endpoint is public and CORS-open (verified with a direct GET returning HTTP 200), so the browser can call it directly like the existing alquran.cloud calls.

## Decisions

**1. IndoPak words endpoint called directly from the browser, cached like ayah text.**
`GET https://api.quran.com/api/v4/verses/by_key/{surah}:{ayah}?words=true&word_fields=text_indopak` returns
`{ verse: { id, verse_number, words: [{ position, char_type_name, text_indopak, ... }] } }`.
Take only `char_type_name === 'word'` entries (verse-end markers like `end` are not words), in `position` order, using `text_indopak`.
Add a `fetchAyahWords(surah, ayah)` helper beside `fetchAyahByReference`, with an `ayahWordsMemoryCache` Map and localStorage key (`remember-ayah-words-cache-v1`), so revisiting an ayah does not re-fetch.
*Alternatives:* `ummahapi.com` (already used, but it only serves Uthmani script — no IndoPak parameter), or alquran.cloud (no IndoPak edition). quran.com is the one that ships `text_indopak` with CORS `*`, verified by direct GET.

**1b. Audio keeps the existing global ayah numbering.**
Audio still needs the global ayah number, which the words endpoint also returns as `verse.id` (262 for `2:255`). Cache that alongside the words so audio needs no second request; `fetchAyahByReference` remains the fallback.

**2. Scramble state lives in one `scrambleAyahs` object keyed by ayah number.**
For each ayah: `{ solution: string[] (source order), bank: WordToken[], slot: WordToken[], selectedKey?: string, submitted?: boolean, isCorrect?: boolean, firstMismatchIndex?: number }`. `WordToken = { uid, text }` where `uid` is `${ayah}-${position}` (or a per-instance id when the same `position` cannot repeat). Using tokens per position rather than bare strings keeps the repeated-word case correct and makes removal unambiguous.
State is built lazily when an ayah screen first loads, and survives Previous/Next.

**3. Bank is shuffled once per ayah, on load.**
Shuffle with Fisher–Yates (same approach as `generateQuestions`). If the shuffle happens to equal the solution and the ayah has more than one word, rotate by one. Never re-shuffle on re-render, so the bank doesn't jump while the user is working.

**4. Submit compares position by position.**
Check `slot.length === solution.length` before allowing Submit. Result: `isCorrect` if every index matches; otherwise highlight indices that match and set `firstMismatchIndex` to the first differing index. Once `submitted` is true no further submission for that ayah is accepted (spec: re-submit prevented).
Submit is also what triggers reveal + audio, mirroring how `revealAnswer` triggers audio in the existing quiz.

**5. Audio reuses `questionAudioRef` and `fetchAyahByReference`.**
On submit, look up the ayah's global number via `fetchAyahByReference('${surah}:${ayah}')` (cached after the first time), then play `getAlafasyAudioUrl(number)`. Reuse the same single-ref audio element and the existing stop-on-change behavior so a new ayah or leaving the test stops playback. Replay resets `currentTime = 0`.
A `scrambleRevealKey` (`${surah}:${ayah}` of the last submitted ayah) drives the audio effect, so audio starts on submit but not on every re-render.

**6. Result summary reuses the Telegram send path.**
`sendResultToTelegram` already guards with `hasSentTelegramResultRef`. The scramble run calls it when the last ayah of the surah is submitted, passing questions built as `{ surahName, ayah, selectedOptionKey, correctOptionKey }`-shaped entries (or a small dedicated summary) so the existing message builder reports total/correct/failed. The failed-ayah list is required by the spec.

**7. Sequential forward gate on correctness.**
The run is an index over the surah's ayahs, starting at 1. `Next` renders disabled unless `scrambleAyahs[current].isCorrect === true`; a correct submit unlocks it for that ayah only, so forward movement can never skip an unanswered or still-wrong ayah. `Previous` is never gated. This makes the run's completeness an invariant of the UI rather than a rule the user must follow: reaching ayah n implies ayahs 1..n-1 were answered correctly, which is what makes the end-of-surah summary total equal the full ayah count.
*Alternatives:* gating only on the last screen, or trusting free navigation and computing failures from unanswered ayahs — both allow a user to "finish" without completing the beginning, so rejected.

**8. Wrong submit: hold the wrong state, then reset.**
A wrong submit sets `wrong: true` and records `wrongKey = index` from the slot order (`mismatchIndices`). The words stay in the slot with mismatched positions highlighted red so the user can see what is wrong. A `setTimeout` of `WRONG_RESET_MS = 10000` then clears the slot, leaving the token list (`tokens`) untouched so the same scramble returns. A visible **Reset now** button clears it earlier and cancels the timer; navigating away clears the timer too, and the entries persist so returning shows the held wrong state (or the already-reset state).
No audio is withheld on a wrong submit: the recitation plays so the user hears the correct ayah while the wrong words are still on screen, then the reset clears it. The solution is never rendered — only which *positions* are wrong, not what belongs there.
*Alternatives:* instant clear (rejected — the user cannot see the mistake), permanent wrong state with a manual reset only (rejected — the user asked for both timeout and button).

**9. UI structure.**
A mode selector above both test sections. Existing quiz stays in its own render branch; `Susun Ayat` adds a branch with: surah select, progress line ("Ayah n of total"), the slot card (RTL, `font-quran-hafs`, placeholder when empty), the bank as wrapped chips (RTL), Submit / Replay / Previous / Next controls, and a per-ayah result line. Next's disabled state reflects the correctness gate, with a short hint ("Order this ayah correctly to continue").

**10. Drag-and-drop on the same buttons.**
Each word chip is `draggable` with `onDragStart` writing the token `uid` to `dataTransfer`. Slot positions accept drops with `onDragOver`/`onDrop`, inserting the dragged token at that index; the bank accepts drops to return a token. Tap handlers stay wired, so drag and tap share one insert/remove path (`insertTokenAt` and `removeToken`), which keeps the mismatch/hold logic identical for both inputs. Keyboard/touch users keep the tap flow, so drag is additive rather than a replacement.

**11. Ayah-order mode reuses the token machinery.**
`Urutan Ayat` treats each whole ayah as one token: `text` is the ayah's IndoPak text, `uid` is `a-${index in range}`, and `solution` is the range's texts in source order. The same `TokenOrderState` shape backs both tests, so place/reorder/check/hold/reset/audio are shared helpers rather than a second implementation. The range is fetched with `https://api.quran.com/api/v4/verses/by_chapter/{surah}?fields=text_indopak&per_page=286` (verified to return all 286 ayahs in one page) and sliced to start..end, normalized so either direction yields the same set. One submission for the whole range; audio plays the range's first ayah on submit, and a dropped ayah plays itself (offset decoded from its uid, only for drag-originated moves so tapping does not fire audio).
*Alternatives:* per-ayah checking like the word test — rejected, the point is ordering across ayahs; a new endpoint per ayah — rejected, one chapter call covers the range.

## Risks / Trade-offs

- [quran.com availability or payload drift] → treat any non-200 / empty word list as an ayah-level error; Submit stays disabled so the user gets an explicit failure instead of a bogus check. Cache successful payloads so one bad network moment doesn't repeat per visit.
- [Very long ayahs (Al-Baqarah has 286 ayahs, some exceeding 40 words)] → the bank wraps and the slot is scrollable; no virtualization, matching the existing page's scale.
- [Audio autoplay blocked before a gesture] → submit is itself a gesture, so playback normally succeeds; Replay is always present as a fallback.
- [Two modes sharing one page/audio ref] → switching modes stops the current audio and clears the active scramble reveal, preventing audio from another mode leaking in.
- [Telegram summary shape differs from the existing quiz] → keep the same builders and only extend with the surah name; verified at implementation by a single end-of-run message.
- [Reset-on-wrong could feel punishing on long ayahs] → the wrong state is held 10s with mismatch highlighting plus a manual Reset button, so the user sees the error before the retry; the bank keeps its original shuffle.
- [Sequential gate frustrates users on long surahs] → Previous always works and answers persist, so the lock only prevents moving *forward*, never reviewing; the surah selector can restart a run.

## Migration Plan

Additive, client-only. No data migration; existing `remember-ayah-api-cache-v1` entries are untouched and a new cache key is introduced. Rollback is reverting the single page plus the new helper.

## Open Questions

None blocking. Whether the scramble test should also be offered for an ayah range (rather than a whole surah) is deferred; the spec fixes whole-surah scope.
