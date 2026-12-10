# Spec Delta

## Purpose

Lets a memorizer test one surah word-for-word: the ayah's words are shuffled, the user reassembles the ayah, the app checks the order and plays the ayah audio, so recall is tested on the ayah itself rather than on recognizing it among options.

## ADDED Requirements
### Requirement: Mode selection on the remember page

The `/remember` page SHALL offer three test modes: `Question` (the existing pick-the-next-ayah quiz), `Susun Ayat` (word-scramble), and `Urutan Ayat` (ayah-order). `Question` MUST remain the default so current behavior is unchanged for users who never switch.

#### Scenario: Default mode preserves the existing quiz
- **WHEN** a user opens `/remember`
- **THEN** the `Question` mode is active and the existing next/previous quiz flow works as before

#### Scenario: Switching to word-scramble mode
- **WHEN** the user selects `Susun Ayat`
- **THEN** the page shows the surah selector for the scramble test and hides the other test sections

#### Scenario: Switching to ayah-order mode
- **WHEN** the user selects `Urutan Ayat`
- **THEN** the page shows surah, start ayah, and end ayah selectors for the ordering test

### Requirement: Ayah-order test over a chosen range

In `Urutan Ayat` mode the user SHALL choose a surah plus a start ayah and end ayah, and the system MUST fetch those ayahs' IndoPak text, present them in a random order as a bank, and let the user assemble them into the correct sequence.

#### Scenario: Range defines the ayah set
- **WHEN** the user picks a surah and start/end ayah
- **THEN** the bank contains exactly those ayahs, shuffled and differing from the source order

#### Scenario: Start and end may be given in either direction
- **WHEN** the user's start ayah is greater than their end ayah
- **THEN** the range is normalized so both orderings produce the same ayah set

#### Scenario: Assembling the sequence
- **WHEN** the user taps or drags an ayah
- **THEN** it moves from the bank to the next slot position, and tapping a placed ayah returns it to the bank

#### Scenario: Correct sequence
- **WHEN** the user submits a sequence matching the source ayah order
- **THEN** the sequence is marked correct, highlighted green, and locked

#### Scenario: Wrong sequence
- **WHEN** the user submits a sequence that differs from the source ayah order
- **THEN** mismatched positions are highlighted for about 10 seconds with a Reset-now button, then the sequence resets to the same shuffled bank

#### Scenario: Ayah text loads in IndoPak
- **WHEN** the range is fetched
- **THEN** each ayah's text is the IndoPak rendering and is shown with the IndoPak font

#### Scenario: Audio on submit
- **WHEN** the user submits the sequence, right or wrong
- **THEN** the first ayah of the range plays, so the user can hear the starting point

#### Scenario: Audio on drag
- **WHEN** the user drops an ayah into the sequence or back to the bank by dragging
- **THEN** that ayah's recitation plays, so the user hears the ayah they are placing

#### Scenario: Audio on click
- **WHEN** the user clicks an ayah to place it or return it to the bank
- **THEN** that ayah's recitation plays

#### Scenario: Order result sent once
- **WHEN** the user submits a correct sequence
- **THEN** one Telegram message is sent with the surah, ayah range, ayah count, and the number of attempts, and no further message is sent for the same run

#### Scenario: Wrong attempt is reported immediately
- **WHEN** the user submits a wrong sequence
- **THEN** a Telegram message is sent right away with the surah, range, attempt number, and for each wrong position the placed ayah and the ayah that belongs there

#### Scenario: Misplaced ayahs are itemized
- **WHEN** the user made wrong attempts before the correct one
- **THEN** the message lists each ayah that was misplaced, with how many attempts it was wrong in, ordered by count

#### Scenario: Changing the range starts a new run
- **WHEN** the user changes the surah, start ayah, or end ayah
- **THEN** the attempt count and misplaced-ayah tallies reset and a later correct answer sends a new message

### Requirement: Per-surah scramble test scope

In `Susun Ayat` mode the user SHALL choose exactly one surah, and the test MUST cover every ayah of that surah from ayah 1 to its last ayah, presented one ayah per screen.

#### Scenario: Surah selection defines the test set
- **WHEN** the user picks a surah in `Susun Ayat` mode
- **THEN** the test starts at ayah 1 and contains one screen per ayah through the surah's last ayah

#### Scenario: Navigation between ayahs
- **WHEN** the user presses Previous or Next
- **THEN** the screen shows the adjacent ayah's slot and scrambled words, and answers assembled on other ayahs are kept

### Requirement: Sequential checking from the first ayah to the last

The test SHALL be checked in ayah order. Next MUST stay locked until the current ayah's word order is correct, so the run always reaches the last ayah by assembling every ayah from ayah 1 onward correctly. Previous MUST remain available so an already completed ayah can be revisited.

#### Scenario: Next locked before a correct answer
- **WHEN** the current ayah has not been answered correctly
- **THEN** Next is disabled and the user cannot move forward past it

#### Scenario: Next unlocked after a correct answer
- **WHEN** the current ayah's submitted word order is correct
- **THEN** Next becomes available and moves to the following ayah

#### Scenario: Previous on a completed ayah
- **WHEN** the user is on ayah n and ayah n-1 was completed correctly
- **THEN** Previous is available and shows ayah n-1 with its result

#### Scenario: Run cannot skip an ayah
- **WHEN** the user tries to reach the final ayah without correctly assembling earlier ayahs
- **THEN** forward movement is blocked at the first incomplete ayah


### Requirement: Ayah words come from the IndoPak word endpoint

For each ayah the page SHALL fetch its words from `https://api.quran.com/api/v4/verses/by_key/{surah}:{ayah}?words=true&word_fields=text_indopak` and MUST use the `verse.words[].text_indopak` values of entries whose `char_type_name` is `word`, in `position` order, as the source-of-truth solution and render them in the IndoPak script.

#### Scenario: Words load for the current ayah
- **WHEN** an ayah screen is shown
- **THEN** the page requests that surah/ayah with `words=true&word_fields=text_indopak` and renders one entry per word in IndoPak script

#### Scenario: Verse-end markers are excluded
- **WHEN** the response includes entries whose `char_type_name` is not `word`
- **THEN** those entries are excluded from the bank, the solution, and the word count

#### Scenario: Words endpoint failure
- **WHEN** the words endpoint returns a non-OK response or an unexpected payload
- **THEN** the screen shows an error for that ayah and does not offer Submit until words load

### Requirement: Scrambled word bank and empty ayah slot

The screen SHALL present the ayah's words in a shuffled order as a word bank, and an empty slot above it that starts with no words.

#### Scenario: Bank is shuffled
- **WHEN** an ayah with more than one word loads
- **THEN** the word bank order differs from the source order

#### Scenario: Single-word ayah
- **WHEN** an ayah has only one word
- **THEN** the bank shows that word and the slot accepts it unchanged

### Requirement: Assembling and undoing words

The user SHALL assemble the ayah by tapping words in the bank, which MUST be removed from the bank and appended to the slot in tap order. Tapping a word already in the slot MUST return it to the bank. The user MUST also be able to place and reorder words by dragging them.

#### Scenario: Adding a word
- **WHEN** the user taps a word in the bank
- **THEN** it disappears from the bank, appears at the next position in the slot, and the ayah's recitation plays

#### Scenario: Undoing a word
- **WHEN** the user taps a word in the slot
- **THEN** it leaves the slot, becomes available in the bank again, and the ayah's recitation plays

#### Scenario: Dragging a word into a position
- **WHEN** the user drags a bank word and drops it between two slot words
- **THEN** the word is inserted at that position, removed from the bank, and the ayah's recitation plays

#### Scenario: Reordering inside the slot
- **WHEN** the user drags a slot word onto another slot position
- **THEN** the slot order changes to the dropped position without losing any words

#### Scenario: Dragging a word out of the slot
- **WHEN** the user drags a slot word onto the bank
- **THEN** the word returns to the bank and the slot closes the gap

#### Scenario: Repeated words in an ayah
- **WHEN** the same word text occurs more than once in the ayah
- **THEN** each occurrence is a separate bank entry that can be placed independently

### Requirement: Submitting checks the assembled ayah

The user SHALL be able to submit the assembled ayah, and the result MUST compare the slot's word order against the source order.

#### Scenario: Correct assembly
- **WHEN** the user submits and every slot word matches the source order
- **THEN** the ayah is marked correct, all slot words are highlighted as correct, and the ayah is locked

#### Scenario: Incorrect assembly shows what is wrong, then resets
- **WHEN** the user submits and at least one slot position differs from the source order
- **THEN** the ayah is marked wrong, mismatched positions are highlighted, and the answer is held in place for about 10 seconds

#### Scenario: Wrong answer resets after the hold
- **WHEN** the wrong-answer hold elapses
- **THEN** every word returns to the original shuffled bank and the slot is emptied so the user orders the ayah again

#### Scenario: Manual reset ends the hold early
- **WHEN** the user presses Reset during the wrong-answer hold
- **THEN** the slot is emptied immediately and the words return to the same shuffled bank

#### Scenario: Wrong answer never reveals the solution
- **WHEN** an ayah is marked wrong
- **THEN** the correct word order is not displayed as the final answer; the recitation of the ayah still plays so the user can hear it

#### Scenario: Submit blocked while incomplete
- **WHEN** the slot does not yet contain every word of the ayah
- **THEN** Submit is unavailable or reports that words are still missing

#### Scenario: Re-submitting a correct ayah is prevented
- **WHEN** an ayah has been answered correctly
- **THEN** its result is shown and further submissions for that ayah are not accepted until the surah is restarted

### Requirement: Audio on answer reveal

On every submit the page SHALL play that ayah's recitation audio using the Alafasy CDN URL already used by `/remember`, and MUST provide a Replay control. Only one ayah audio MUST play at a time, and leaving the ayah screen MUST stop playback.

#### Scenario: Audio plays after a correct answer
- **WHEN** the user submits a correct ayah
- **THEN** that ayah's recitation starts and a Replay button is available

#### Scenario: Audio plays after a wrong answer
- **WHEN** the user submits a wrong ayah
- **THEN** that ayah's recitation starts, so the user hears the correct ayah before it resets

#### Scenario: Replay
- **WHEN** the user presses Replay
- **THEN** the current ayah's audio restarts from the beginning

#### Scenario: Autoplay blocked
- **WHEN** the browser blocks playback until a gesture occurs
- **THEN** the page continues to show the result and the Replay control still works

#### Scenario: Navigation stops audio
- **WHEN** the user moves to another ayah or leaves the test
- **THEN** the previous ayah's audio stops

### Requirement: Surah test result

After the user has completed the last ayah correctly, the page SHALL summarize the surah test as total, correct, and failed ayahs, and MUST send that summary (including the failed ayah list) to Telegram from the same result path used by the existing quiz.

#### Scenario: Result sent once at the end
- **WHEN** the final ayah is answered correctly
- **THEN** one Telegram summary is sent listing the surah, ayah range, totals, and failed ayahs

#### Scenario: Summary covers the whole surah
- **WHEN** the final ayah is answered correctly
- **THEN** the totals equal the surah's full ayah count, because sequential checking guarantees every ayah from ayah 1 preceded it

#### Scenario: Retry does not duplicate
- **WHEN** the result was already sent for the current run
- **THEN** no second summary is sent
