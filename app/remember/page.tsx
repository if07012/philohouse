'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type SurahOption = {
  id: number;
  name: string;
  totalAyah: number;
};

type MemorizedItem = {
  id: string;
  surahId: number;
  surahName: string;
  startAyah: number;
  endAyah: number;
  createdAt: string;
};

const SURAH_OPTIONS: SurahOption[] = [
  { id: 1, name: 'Al-Fatihah', totalAyah: 7 },
  { id: 2, name: 'Al-Baqarah', totalAyah: 286 },
  { id: 3, name: 'Ali Imran', totalAyah: 200 },
  { id: 18, name: 'Al-Kahf', totalAyah: 110 },
  { id: 36, name: 'Yasin', totalAyah: 83 },
  { id: 55, name: 'Ar-Rahman', totalAyah: 78 },
  { id: 67, name: 'Al-Mulk', totalAyah: 30 },
  { id: 78, name: 'An-Naba', totalAyah: 40 },
  { id: 79, name: "An-Nazi'at", totalAyah: 46 },
  { id: 80, name: 'Abasa', totalAyah: 42 },
  { id: 81, name: 'At-Takwir', totalAyah: 29 },
  { id: 82, name: 'Al-Infitar', totalAyah: 19 },
  { id: 83, name: 'Al-Mutaffifin', totalAyah: 36 },
  { id: 84, name: 'Al-Inshiqaq', totalAyah: 25 },
  { id: 85, name: 'Al-Buruj', totalAyah: 22 },
  { id: 86, name: 'At-Tariq', totalAyah: 17 },
  { id: 87, name: "Al-A'la", totalAyah: 19 },
  { id: 88, name: 'Al-Ghashiyah', totalAyah: 26 },
  { id: 89, name: 'Al-Fajr', totalAyah: 30 },
  { id: 90, name: 'Al-Balad', totalAyah: 20 },
  { id: 91, name: 'Ash-Shams', totalAyah: 15 },
  { id: 92, name: 'Al-Layl', totalAyah: 21 },
  { id: 93, name: 'Ad-Duhaa', totalAyah: 11 },
  { id: 94, name: 'Ash-Sharh', totalAyah: 8 },
  { id: 95, name: 'At-Tin', totalAyah: 8 },
  { id: 96, name: 'Al-Alaq', totalAyah: 19 },
  { id: 97, name: 'Al-Qadr', totalAyah: 5 },
  { id: 98, name: 'Al-Bayyinah', totalAyah: 8 },
  { id: 99, name: 'Az-Zalzalah', totalAyah: 8 },
  { id: 100, name: 'Al-Adiyat', totalAyah: 11 },
  { id: 101, name: "Al-Qari'ah", totalAyah: 11 },
  { id: 102, name: 'At-Takathur', totalAyah: 8 },
  { id: 103, name: 'Al-Asr', totalAyah: 3 },
  { id: 104, name: 'Al-Humazah', totalAyah: 9 },
  { id: 105, name: 'Al-Fil', totalAyah: 5 },
  { id: 106, name: 'Quraysh', totalAyah: 4 },
  { id: 107, name: "Al-Ma'un", totalAyah: 7 },
  { id: 108, name: 'Al-Kawthar', totalAyah: 3 },
  { id: 109, name: 'Al-Kafirun', totalAyah: 6 },
  { id: 110, name: 'An-Nasr', totalAyah: 3 },
  { id: 111, name: 'Al-Masad', totalAyah: 5 },
  { id: 112, name: 'Al-Ikhlas', totalAyah: 4 },
  { id: 113, name: 'Al-Falaq', totalAyah: 5 },
  { id: 114, name: 'An-Nas', totalAyah: 6 },
];
const STORAGE_KEY = 'remember-ayah-items-v1';
const AYAH_CACHE_STORAGE_KEY = 'remember-ayah-api-cache-v1';
const AYAH_WORDS_CACHE_STORAGE_KEY = 'remember-ayah-words-indopak-cache-v1';
const AYAH_LATIN_CACHE_STORAGE_KEY = 'remember-ayah-latin-cache-v1';
const AYAH_API_BASE_URL = 'https://api.alquran.cloud/v1/ayah';
const AYAH_WORDS_API_BASE_URL = 'https://api.quran.com/api/v4/verses/by_key';
/** Global ayah index (1–6236) for Mishary Alafasy audio on cdn.islamic.network */
const QURAN_AUDIO_ALAFASY_BASE = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy';
const ayahMemoryCache = new Map<string, AyahApiData>();
const ayahWordsMemoryCache = new Map<string, string[]>();
/** Wrong answers are held this long so the user can see the mistakes before the reset */
const WRONG_RESET_MS = 10_000;
/** Long enough to read which ayah each wrong slot should hold */
const ORDER_WRONG_RESET_MS = 30_000;
/** Ayah banks longer than this are shown a page at a time */
const ORDER_BANK_PAGE_SIZE = 5;
/** Correct answers are held this long (with a message) before the next repetition resets */
const SUCCESS_RESET_MS = 2_000;
const shuffleWords = <T,>(items: T[]): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

function getAlafasyAudioUrl(globalAyahNumber: number) {
  return `${QURAN_AUDIO_ALAFASY_BASE}/${globalAyahNumber}.mp3`;
}

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

function SuccessToast({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-green-600 px-4 py-2 text-center text-sm font-semibold text-white shadow-lg"
    >
      {message}
    </div>
  );
}

type AyahApiData = {
  number: number;
  numberInSurah: number;
  text: string;
  surah: {
    number: number;
    englishName: string;
  };
};

/** Latin transliteration per ayah key, cached like the words (null = endpoint has none) */
type AyahLatinCacheRecord = Record<string, string | null>;

type AyahCacheRecord = Record<string, AyahApiData>;
type AyahWordsCacheRecord = Record<string, string[]>;

type WordToken = { uid: string; text: string };

type ScrambleAyahState = {
  loading: boolean;
  error: string | null;
  solution: string[];
  /** Latin transliteration per solution index, shown on that ayah's card */
  latin: string[];
  /** All words in their original shuffled order; the bank is this minus the slot */
  tokens: WordToken[];
  slot: WordToken[];
  isCorrect: boolean;
  /** Correct submissions so far; the test counts as done once this reaches the repeat target */
  successCount: number;
  /** Correct answer held briefly with a message before the repetition resets */
  successFlash: boolean;
  /** Wrong answer held so the user can see the mistakes before the reset */
  wrong: boolean;
  mismatchIndices: number[];
};

export default function RememberPage() {
  const [selectedSurahId, setSelectedSurahId] = useState<number>(SURAH_OPTIONS[0].id);
  const [selectedStartAyah, setSelectedStartAyah] = useState<number>(1);
  const [selectedEndAyah, setSelectedEndAyah] = useState<number>(1);
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [isSendingResult, setIsSendingResult] = useState(false);
  const [hasSentTelegramResult, setHasSentTelegramResult] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [telegramError, setTelegramError] = useState<string | null>(null);
  const [generatedQuestions, setGeneratedQuestions] = useState<
    Array<{
      id: string;
      surahId: number;
      surahName: string;
      ayah: number;
      /** Global ayah number from API (matches audio filename, e.g. 262 → 262.mp3) */
      questionGlobalNumber: number;
      questionText: string;
      options: Array<{ surahId: number; ayah: number; text: string }>;
      correctOptionKey: string;
      selectedOptionKey?: string;
      isRevealed?: boolean;
      ruleType: 'next' | 'previous';
    }>
  >([]);
  const [items, setItems] = useState<MemorizedItem[]>(() => {
    if (typeof window === 'undefined') return [];

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw) as Array<
        MemorizedItem & { ayah?: number; startAyah?: number; endAyah?: number }
      >;

      if (!Array.isArray(parsed)) return [];

      return parsed
        .map((item) => {
          const mappedStart = item.startAyah ?? item.ayah;
          const mappedEnd = item.endAyah ?? item.ayah;
          if (!mappedStart || !mappedEnd) return null;

          return {
            id: item.id,
            surahId: item.surahId,
            surahName: item.surahName,
            startAyah: mappedStart,
            endAyah: mappedEnd,
            createdAt: item.createdAt,
          };
        })
        .filter((item): item is MemorizedItem => item !== null);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      return [];
    }
  });
  const hasSentTelegramResultRef = useRef(false);
  const questionAudioRef = useRef<HTMLAudioElement | null>(null);

  const [mode, setMode] = useState<'question' | 'scramble' | 'order'>('question');
  /** Correct repetitions required before an ayah (or its order test) counts as done */
  const [repeatCount, setRepeatCount] = useState(3);
  const successTarget = Math.max(1, repeatCount);
  const [scrambleSurahId, setScrambleSurahId] = useState<number>(SURAH_OPTIONS[0].id);
  const [scrambleAyahIndex, setScrambleAyahIndex] = useState<number>(0);
  const [scrambleAyahs, setScrambleAyahs] = useState<Record<number, ScrambleAyahState>>({});
  const scrambleTelegramRef = useRef(false);
  const wrongResetTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  /** Correct-but-not-done answers hold briefly with a message before the next repetition */
  const successResetTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  /** Bumped on every submit (right or wrong) so the ayah audio plays once per attempt */
  const [audioPlayKey, setAudioPlayKey] = useState(0);

  // Ayah-order test (Urutan Ayat): whole ayahs of a chosen range, shuffled.
  const [orderSurahId, setOrderSurahId] = useState<number>(SURAH_OPTIONS[0].id);
  const [orderStartAyah, setOrderStartAyah] = useState<number>(1);
  const [orderEndAyah, setOrderEndAyah] = useState<number>(3);
  const [orderEntry, setOrderEntry] = useState<ScrambleAyahState | null>(null);
  const orderResetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const orderRequestRef = useRef(0);
  const orderTelegramRef = useRef(false);
  const [orderAttempts, setOrderAttempts] = useState(0);
  /** Wrong attempts per ayah number, so the result can show which ayahs are commonly misplaced */
  const [orderPositionErrors, setOrderPositionErrors] = useState<Record<number, number>>({});

  /** Exercise clock: runs only while the tab is visible; freezes when the run completes */
  const [elapsedMs, setElapsedMs] = useState(0);
  const [runActive, setRunActive] = useState(false);
  const elapsedRef = useRef(0);
  const perAyahRef = useRef<Record<string, number>>({});
  const lastTickRef = useRef<number | null>(null);
  /** What the current tick is timing: "Ayah 3", "Urutan 1–3", "Q2" */
  const currentKeyRef = useRef<string | null>(null);
  const runActiveRef = useRef(false);

  /** Move the wall-clock delta since the last tick into the totals */
  const flushClock = () => {
    if (!runActiveRef.current) return;
    const nowMs = Date.now();
    // Time spent on another tab does not count toward the exercise.
    if (document.hidden) {
      lastTickRef.current = nowMs;
      return;
    }
    const last = lastTickRef.current;
    lastTickRef.current = nowMs;
    if (last === null) return;
    const delta = Math.max(0, nowMs - last);
    if (!delta) return;
    elapsedRef.current += delta;
    const key = currentKeyRef.current;
    if (key) perAyahRef.current[key] = (perAyahRef.current[key] ?? 0) + delta;
    setElapsedMs(elapsedRef.current);
  };

  useEffect(() => {
    if (!runActive) return;
    const id = setInterval(flushClock, 1000);
    const onVisibility = () => {
      if (document.hidden) {
        flushClock();
        lastTickRef.current = null;
      } else {
        lastTickRef.current = Date.now();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [runActive]);

  const startRun = () => {
    elapsedRef.current = 0;
    perAyahRef.current = {};
    lastTickRef.current = Date.now();
    runActiveRef.current = true;
    setElapsedMs(0);
    setRunActive(true);
  };
  const endRun = () => {
    flushClock();
    runActiveRef.current = false;
    lastTickRef.current = null;
    setRunActive(false);
  };
  /** Duration at fire time, read from refs so effects do not re-run each tick */
  const elapsedMsNow = () => {
    flushClock();
    return elapsedRef.current;
  };
  /** Close out the current ayah's timer and start timing a new one */
  const markKey = (key: string) => {
    if (!runActiveRef.current) return;
    flushClock();
    currentKeyRef.current = key;
  };
  /** Per-ayah timings for one test, as report lines */
  const perAyahLines = (prefix: string) =>
    Object.entries(perAyahRef.current)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, ms]) => `- ${key}: ${formatDuration(ms)}`);

  const scrambleSurah = useMemo(
    () => SURAH_OPTIONS.find((item) => item.id === scrambleSurahId) ?? SURAH_OPTIONS[0],
    [scrambleSurahId]
  );
  const scrambleAyah = scrambleAyahIndex + 1;
  /** Last submitted ayah drives audio, so it plays once per submit (correct or wrong) */
  const submittedAyahKey = useMemo(() => {
    if (mode !== 'scramble' || !audioPlayKey) return '';
    return `${scrambleSurahId}:${scrambleAyah}:${audioPlayKey}`;
  }, [mode, scrambleSurahId, scrambleAyah, audioPlayKey]);

  const scrambleEntry = scrambleAyahs[scrambleAyah];

  const orderSurah = useMemo(
    () => SURAH_OPTIONS.find((item) => item.id === orderSurahId) ?? SURAH_OPTIONS[0],
    [orderSurahId]
  );
  const orderAyahOptions = useMemo(
    () => Array.from({ length: orderSurah.totalAyah }, (_, idx) => idx + 1),
    [orderSurah.totalAyah]
  );

  const selectedSurah = useMemo(
    () => SURAH_OPTIONS.find((item) => item.id === selectedSurahId) ?? SURAH_OPTIONS[0],
    [selectedSurahId]
  );

  const ayahOptions = useMemo(
    () => Array.from({ length: selectedSurah.totalAyah }, (_, idx) => idx + 1),
    [selectedSurah.totalAyah]
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);
  useEffect(() => {
    hasSentTelegramResultRef.current = hasSentTelegramResult;
  }, [hasSentTelegramResult]);

  const activeQuestion =
    generatedQuestions.length > 0 ? generatedQuestions[currentQuestionIndex] : null;

  const activeQuestionRef = useRef(activeQuestion);
  activeQuestionRef.current = activeQuestion;

  /** Only the question id — stable when user selects an answer on the same screen */
  const activeQuestionIdForAudio = activeQuestion?.id ?? null;

  useEffect(() => {
    const stopCurrent = () => {
      const current = questionAudioRef.current;
      if (current) {
        current.pause();
        current.src = '';
        questionAudioRef.current = null;
      }
    };

    const q = activeQuestionRef.current;
    if (mode !== 'question' || !activeQuestionIdForAudio || !q || q.id !== activeQuestionIdForAudio) {
      stopCurrent();
      return;
    }

    stopCurrent();

    const url = getAlafasyAudioUrl(q.questionGlobalNumber);
    const audio = new Audio(url);
    questionAudioRef.current = audio;
    void audio.play().catch(() => {
      /* autoplay may be blocked until user gesture; Replay still works */
    });

    return () => {
      audio.pause();
      audio.src = '';
      if (questionAudioRef.current === audio) {
        questionAudioRef.current = null;
      }
    };
  }, [activeQuestionIdForAudio, mode]);

  /** Scramble mode audio: plays once per submitted ayah (key changes on submit) */
  useEffect(() => {
    if (!submittedAyahKey) return;

    const stop = () => {
      const current = questionAudioRef.current;
      if (current) {
        current.pause();
        current.src = '';
        questionAudioRef.current = null;
      }
    };
    stop();

    let cancelled = false;
    void (async () => {
      try {
        const [surahPart, ayahPart] = submittedAyahKey.split(':');
        const ayahData = await fetchAyahByReference(`${surahPart}:${ayahPart}`);
        if (cancelled) return;
        const audio = new Audio(getAlafasyAudioUrl(ayahData.number));
        questionAudioRef.current = audio;
        void audio.play().catch(() => {});
      } catch {
        // Audio is best-effort; the result stays visible and Replay remains available.
      }
    })();

    return () => {
      cancelled = true;
      stop();
    };
  }, [submittedAyahKey]);

  function replayQuestionAudio() {
    const audio = questionAudioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    void audio.play().catch(() => {});
  }

  async function fetchAyahWords(surahId: number, ayah: number): Promise<string[]> {
    const reference = `${surahId}:${ayah}`;
    const cachedInMemory = ayahWordsMemoryCache.get(reference);
    if (cachedInMemory) return cachedInMemory;

    if (typeof window !== 'undefined') {
      try {
        const rawCache = window.localStorage.getItem(AYAH_WORDS_CACHE_STORAGE_KEY);
        if (rawCache) {
          const parsedCache = JSON.parse(rawCache) as AyahWordsCacheRecord;
          const cachedFromStorage = parsedCache[reference];
          if (cachedFromStorage) {
            ayahWordsMemoryCache.set(reference, cachedFromStorage);
            return cachedFromStorage;
          }
        }
      } catch {
        window.localStorage.removeItem(AYAH_WORDS_CACHE_STORAGE_KEY);
      }
    }

    const response = await fetch(
      `${AYAH_WORDS_API_BASE_URL}/${surahId}:${ayah}?words=true&word_fields=text_indopak`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch ayah words: ${reference}`);
    }

    const body = (await response.json()) as {
      verse?: {
        words?: Array<{ position: number; char_type_name?: string; text_indopak?: string }>;
      };
    };
    const verseWords = body.verse?.words ?? [];
    const words = verseWords
      .filter((word) => word.char_type_name === 'word' && word.text_indopak)
      .sort((a, b) => a.position - b.position)
      .map((word) => word.text_indopak as string);
    if (!words?.length) {
      throw new Error(`Invalid ayah words response: ${reference}`);
    }

    ayahWordsMemoryCache.set(reference, words);
    if (typeof window !== 'undefined') {
      try {
        const rawCache = window.localStorage.getItem(AYAH_WORDS_CACHE_STORAGE_KEY);
        const parsedCache = rawCache ? (JSON.parse(rawCache) as AyahWordsCacheRecord) : {};
        parsedCache[reference] = words;
        window.localStorage.setItem(AYAH_WORDS_CACHE_STORAGE_KEY, JSON.stringify(parsedCache));
      } catch {
        window.localStorage.removeItem(AYAH_WORDS_CACHE_STORAGE_KEY);
      }
    }
    return words;
  }

  /** Latin transliteration for one ayah ('' when the API has none) */
  async function fetchAyahLatin(surahId: number, ayah: number): Promise<string> {
    const [latin] = await fetchAyahLatinMany([`${surahId}:${ayah}`]);
    return latin ?? '';
  }

  /** Batch latin lookup with its own localStorage cache ('' means none available) */
  async function fetchAyahLatinMany(references: string[]): Promise<string[]> {
    const out: string[] = [];
    const missing: string[] = [];

    let stored: AyahLatinCacheRecord = {};
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(AYAH_LATIN_CACHE_STORAGE_KEY);
        stored = raw ? (JSON.parse(raw) as AyahLatinCacheRecord) : {};
      } catch {
        window.localStorage.removeItem(AYAH_LATIN_CACHE_STORAGE_KEY);
      }
    }

    for (const reference of references) {
      if (stored[reference] !== undefined) out.push(stored[reference] ?? '');
      else missing.push(reference);
    }
    if (!missing.length) return out;

    const fetched: AyahLatinCacheRecord = {};
    await Promise.all(
      missing.map(async (reference) => {
        try {
          const response = await fetch(
            `${AYAH_WORDS_API_BASE_URL}/${reference}?translations=57`
          );
          if (!response.ok) return;
          const body = (await response.json()) as {
            verse?: { translations?: Array<{ text?: string }> };
          };
          const text = (body.verse?.translations?.[0]?.text ?? '')
            .replace(/<[^>]*>/g, '')
            .trim();
          fetched[reference] = text || null;
        } catch {
          // Latin text is decorative; a failed lookup leaves the card without it.
        }
      })
    );

    Object.assign(stored, fetched);
    try {
      window.localStorage.setItem(AYAH_LATIN_CACHE_STORAGE_KEY, JSON.stringify(stored));
    } catch {
      window.localStorage.removeItem(AYAH_LATIN_CACHE_STORAGE_KEY);
    }
    for (const reference of missing) out.push(fetched[reference] ?? '');
    return out;
  }

  async function playAyahAudioByKey(optionKey: string) {
    const [surahPart, ayahPart] = optionKey.split(':');
    const surahId = Number(surahPart);
    const ayah = Number(ayahPart);
    if (!surahId || !ayah) return;

    try {
      const ayahData = await fetchAyahByReference(`${surahId}:${ayah}`);
      const current = questionAudioRef.current;
      if (current) {
        current.pause();
        current.src = '';
      }
      const audio = new Audio(getAlafasyAudioUrl(ayahData.number));
      questionAudioRef.current = audio;
      void audio.play().catch(() => {});
    } catch {
      // Ignore audio fallback failures silently.
    }
  }

  function resetForm() {
    setSelectedStartAyah(1);
    setSelectedEndAyah(1);
  }

  function addMemorizedAyahRange() {
    const startAyah = Math.min(selectedStartAyah, selectedEndAyah);
    const endAyah = Math.max(selectedStartAyah, selectedEndAyah);
    const exists = items.some(
      (item) =>
        item.surahId === selectedSurah.id &&
        item.startAyah === startAyah &&
        item.endAyah === endAyah
    );

    if (exists) return;

    const newItem: MemorizedItem = {
      id: `${selectedSurah.id}:${startAyah}-${endAyah}`,
      surahId: selectedSurah.id,
      surahName: selectedSurah.name,
      startAyah,
      endAyah,
      createdAt: new Date().toISOString(),
    };

    setItems((prev) => [newItem, ...prev]);
    resetForm();
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  async function fetchAyahByReference(reference: string) {
    const cachedInMemory = ayahMemoryCache.get(reference);
    if (cachedInMemory) {
      return cachedInMemory;
    }

    if (typeof window !== 'undefined') {
      const rawCache = window.localStorage.getItem(AYAH_CACHE_STORAGE_KEY);
      if (rawCache) {
        try {
          const parsedCache = JSON.parse(rawCache) as AyahCacheRecord;
          const cachedFromStorage = parsedCache[reference];
          if (cachedFromStorage) {
            ayahMemoryCache.set(reference, cachedFromStorage);
            return cachedFromStorage;
          }
        } catch {
          window.localStorage.removeItem(AYAH_CACHE_STORAGE_KEY);
        }
      }
    }

    const response = await fetch(`${AYAH_API_BASE_URL}/${reference}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch ayah reference: ${reference}`);
    }

    const body = (await response.json()) as { data?: AyahApiData };
    if (!body.data) {
      throw new Error(`Invalid ayah response for reference: ${reference}`);
    }

    ayahMemoryCache.set(reference, body.data);

    if (typeof window !== 'undefined') {
      try {
        const rawCache = window.localStorage.getItem(AYAH_CACHE_STORAGE_KEY);
        const parsedCache = rawCache ? (JSON.parse(rawCache) as AyahCacheRecord) : {};
        parsedCache[reference] = body.data;
        window.localStorage.setItem(AYAH_CACHE_STORAGE_KEY, JSON.stringify(parsedCache));
      } catch {
        window.localStorage.removeItem(AYAH_CACHE_STORAGE_KEY);
      }
    }

    return body.data;
  }

  async function generateQuestions() {
    if (items.length === 0 || questionCount < 1) {
      setGeneratedQuestions([]);
      setCurrentQuestionIndex(0);
      setGenerationError(null);
      return;
    }

    setIsGeneratingQuestions(true);
    setGenerationError(null);
    setTelegramError(null);
    setHasSentTelegramResult(false);
    startRun();

    const pool = items.flatMap((item) =>
      Array.from({ length: item.endAyah - item.startAyah + 1 }, (_, index) => ({
        surahId: item.surahId,
        surahName: item.surahName,
        ayah: item.startAyah + index,
      }))
    );

    const uniquePool = pool.filter(
      (entry, idx, arr) =>
        arr.findIndex(
          (x) => x.surahId === entry.surahId && x.surahName === entry.surahName && x.ayah === entry.ayah
        ) === idx
    );

    if (uniquePool.length === 0) {
      setGeneratedQuestions([]);
      setCurrentQuestionIndex(0);
      setIsGeneratingQuestions(false);
      return;
    }

    try {
      const shuffledPool = [...uniquePool];
      for (let i = shuffledPool.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledPool[i], shuffledPool[j]] = [shuffledPool[j], shuffledPool[i]];
      }

      const questionList = await Promise.all(
        Array.from({ length: questionCount }, async (_, index) => {
          // Ensure every ayah in the selected ranges is used once before repeating.
          const questionBase = shuffledPool[index % shuffledPool.length];
          const questionApi = await fetchAyahByReference(
            `${questionBase.surahId}:${questionBase.ayah}`
          );

          const surah = SURAH_OPTIONS.find((item) => item.id === questionBase.surahId);
          const isLastAyahInSurah =
            questionApi.numberInSurah >= (surah?.totalAyah ?? questionApi.numberInSurah);
          const ruleType: 'next' | 'previous' = isLastAyahInSurah ? 'previous' : 'next';
          const expectedGlobalAyah = isLastAyahInSurah
            ? Math.max(1, questionApi.number - 1)
            : questionApi.number + 1;
          const correctApi = await fetchAyahByReference(String(expectedGlobalAyah));
          const correctOptionKey = `${correctApi.surah.number}:${correctApi.numberInSurah}`;

          const distractorCandidates = uniquePool.filter(
            (entry) =>
              !(
                entry.surahId === correctApi.surah.number &&
                entry.ayah === correctApi.numberInSurah
              )
          );

          const distractors: Array<{ surahId: number; ayah: number }> = [];
          while (distractors.length < 3 && distractorCandidates.length > 0) {
            const randomIndex = Math.floor(Math.random() * distractorCandidates.length);
            const picked = distractorCandidates[randomIndex];
            distractors.push({ surahId: picked.surahId, ayah: picked.ayah });
            distractorCandidates.splice(randomIndex, 1);
          }

          while (distractors.length < 3) {
            const randomFallback = uniquePool[Math.floor(Math.random() * uniquePool.length)];
            const fallbackKey = `${randomFallback.surahId}:${randomFallback.ayah}`;
            if (fallbackKey !== correctOptionKey || uniquePool.length === 1) {
              distractors.push({ surahId: randomFallback.surahId, ayah: randomFallback.ayah });
            }
          }

          const optionBase: Array<{ surahId: number; ayah: number; text: string }> = [
            {
              surahId: correctApi.surah.number,
              ayah: correctApi.numberInSurah,
              text: correctApi.text.trim(),
            },
            ...distractors.map((d) => ({
              surahId: d.surahId,
              ayah: d.ayah,
              text: '',
            })),
          ];

          for (let i = 1; i < optionBase.length; i += 1) {
            const optionAyah = await fetchAyahByReference(`${optionBase[i].surahId}:${optionBase[i].ayah}`);
            optionBase[i] = {
              surahId: optionBase[i].surahId,
              ayah: optionBase[i].ayah,
              text: optionAyah.text.trim(),
            };
          }

          for (let i = optionBase.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [optionBase[i], optionBase[j]] = [optionBase[j], optionBase[i]];
          }

          return {
            id: `q-${Date.now()}-${index}`,
            surahId: questionBase.surahId,
            surahName: questionBase.surahName,
            ayah: questionBase.ayah,
            questionGlobalNumber: questionApi.number,
            questionText: questionApi.text.trim(),
            options: optionBase,
            correctOptionKey,
            ruleType,
          };
        })
      );

      setGeneratedQuestions(questionList);
      setCurrentQuestionIndex(0);
    } catch (error) {
      setGenerationError(
        error instanceof Error ? error.message : 'Failed to generate questions from API.'
      );
      setGeneratedQuestions([]);
      setCurrentQuestionIndex(0);
    } finally {
      setIsGeneratingQuestions(false);
    }
  }

  function selectAnswer(questionId: string, optionKey: string) {
    setGeneratedQuestions((prev) =>
      prev.map((question) =>
        question.id === questionId ? { ...question, selectedOptionKey: optionKey } : question
      )
    );
    void playAyahAudioByKey(optionKey);
  }

  function bankOf(entry: ScrambleAyahState): WordToken[] {
    const placed = new Set(entry.slot.map((token) => token.uid));
    return entry.tokens.filter((token) => !placed.has(token.uid));
  }

  /** Shared by both tests: place at a slot index, reorder in the slot, or send back to the bank. */
  function withTokenMoved(
    entry: ScrambleAyahState,
    uid: string,
    target: number | 'bank'
  ): ScrambleAyahState {
    if (entry.isCorrect || entry.successFlash) return entry;
    const slot = [...entry.slot];
    const fromIndex = slot.findIndex((token) => token.uid === uid);
    const token = fromIndex >= 0 ? slot[fromIndex] : entry.tokens.find((item) => item.uid === uid);

    if (target === 'bank') {
      if (fromIndex === -1) return entry;
      slot.splice(fromIndex, 1);
      return { ...entry, slot, wrong: false, mismatchIndices: [] };
    }
    if (!token) return entry;
    if (fromIndex >= 0) slot.splice(fromIndex, 1);
    slot.splice(Math.min(target, slot.length), 0, token);
    return { ...entry, slot, wrong: false, mismatchIndices: [] };
  }

  /** Shared by both tests: position-by-position comparison against the solution. */
  function checkEntry(entry: ScrambleAyahState) {
    const isCorrect =
      entry.slot.length === entry.solution.length &&
      entry.slot.every((token, index) => token.text === entry.solution[index]);
    if (isCorrect) return { isCorrect: true, mismatchIndices: [] as number[] };
    return {
      isCorrect: false,
      mismatchIndices: entry.slot
        .map((token, index) => (token.text === entry.solution[index] ? -1 : index))
        .filter((index) => index !== -1),
    };
  }

  /** Fills a bank of shuffled tokens, rotating by one so it never starts already solved. */
  function buildScrambleState(words: string[], uidPrefix = 'w', latin: string[] = []): ScrambleAyahState {
    const solution = words;
    let tokens: WordToken[] = words.map((text, position) => ({
      uid: `${uidPrefix}-${position}`,
      text,
    }));
    tokens = shuffleWords(tokens);
    if (
      tokens.length > 1 &&
      tokens.every((token, index) => token.text === solution[index])
    ) {
      tokens = [...tokens.slice(1), tokens[0]];
    }
    return {
      loading: false,
      error: null,
      solution,
      latin,
      tokens,
      slot: [],
      isCorrect: false,
      successCount: 0,
      successFlash: false,
      wrong: false,
      mismatchIndices: [],
    };
  }

  const emptyEntry = (loading: boolean, error: string | null = null): ScrambleAyahState => ({
    loading,
    error,
    solution: [],
    latin: [],
    tokens: [],
    slot: [],
    isCorrect: false,
    successCount: 0,
    successFlash: false,
    wrong: false,
    mismatchIndices: [],
  });

  async function ensureScrambleAyah(surahId: number, ayah: number) {
    if (scrambleAyahs[ayah]) return;
    setScrambleAyahs((prev) => ({ ...prev, [ayah]: emptyEntry(true) }));
    try {
      const [words, latin] = await Promise.all([
        fetchAyahWords(surahId, ayah),
        fetchAyahLatin(surahId, ayah),
      ]);
      setScrambleAyahs((prev) => ({ ...prev, [ayah]: buildScrambleState(words, 'w', [latin]) }));
    } catch (error) {
      setScrambleAyahs((prev) => ({
        ...prev,
        [ayah]: emptyEntry(
          false,
          error instanceof Error ? error.message : 'Failed to load ayah words.'
        ),
      }));
    }
  }

  async function loadOrderRange(surahId: number, startAyah: number, endAyah: number) {
    const requestId = orderRequestRef.current + 1;
    orderRequestRef.current = requestId;
    clearTimeout(orderResetTimer.current ?? undefined);
    orderResetTimer.current = null;
    setOrderEntry(emptyEntry(true));

    try {
      const from = Math.min(startAyah, endAyah);
      const to = Math.max(startAyah, endAyah);
      const [range, latins] = await Promise.all([
        fetchAyahRange(surahId, startAyah, endAyah),
        fetchAyahLatinMany(
          Array.from({ length: to - from + 1 }, (_, index) => `${surahId}:${from + index}`)
        ),
      ]);
      if (orderRequestRef.current !== requestId) return;
      setOrderEntry(buildScrambleState(range, 'a', latins));
    } catch (error) {
      if (orderRequestRef.current !== requestId) return;
      setOrderEntry(
        emptyEntry(false, error instanceof Error ? error.message : 'Failed to load ayahs.')
      );
    }
  }

  /** Auto-check: once a batch's ayahs are all placed, show mistakes and hold the next batch back */
  useEffect(() => {
    if (mode !== 'order') return;
    setOrderEntry((current) => {
      if (
        !current ||
        current.loading ||
        current.error ||
        current.isCorrect ||
        current.wrong ||
        current.mismatchIndices.length > 0
      ) {
        return current;
      }
      const placed = new Set(current.slot.map((token) => token.uid));
      const unplaced = current.tokens.filter((token) => !placed.has(token.uid));
      if (!unplaced.length) return current;
      const chunkOf = (uid: string) => Math.floor(Number(uid.split('-')[1]) / ORDER_BANK_PAGE_SIZE);
      const frontier = Math.min(...unplaced.map((token) => chunkOf(token.uid)));
      // Only the batches fully placed before the still-open one are checkable.
      if (frontier === 0) return current;
      const mismatches: number[] = [];
      for (let chunk = 0; chunk < frontier; chunk += 1) {
        const start = chunk * ORDER_BANK_PAGE_SIZE;
        const end = Math.min(start + ORDER_BANK_PAGE_SIZE, current.solution.length);
        for (let index = start; index < end; index += 1) {
          if (current.slot[index]?.text !== current.solution[index]) mismatches.push(index);
        }
      }
      if (!mismatches.length) return current;
      return { ...current, mismatchIndices: mismatches };
    });
  }, [mode, orderEntry?.slot, orderEntry?.mismatchIndices]);

  function moveTokenToSlot(ayah: number, uid: string, insertAt?: number) {
    clearTimeout(wrongResetTimers.current[ayah]);
    delete wrongResetTimers.current[ayah];
    setScrambleAyahs((prev) => {
      const entry = prev[ayah];
      if (!entry || entry.isCorrect || entry.successFlash) return prev;
      const token = entry.tokens.find((item) => item.uid === uid);
      if (!token || entry.slot.some((item) => item.uid === uid)) return prev;
      const slot = [...entry.slot];
      slot.splice(insertAt ?? slot.length, 0, token);
      return {
        ...prev,
        [ayah]: { ...entry, slot, wrong: false, mismatchIndices: [] },
      };
    });
  }

  /** Plays the current ayah's recitation (word mode has one ayah per screen). */
  function playCurrentScrambleAyah() {
    playAyahAudio(scrambleSurahId, scrambleAyah);
  }

  /** Word-mode move wrapper used by drag/drop so moving a word plays the ayah. */
  function dropScrambleToken(ayah: number, uid: string, action: 'slot' | 'bank' | 'reorder', insertAt?: number) {
    if (action === 'bank') moveTokenWithinSlot(ayah, uid, null);
    else if (action === 'reorder') moveTokenWithinSlot(ayah, uid, insertAt ?? null);
    else moveTokenToSlot(ayah, uid, insertAt);
    playCurrentScrambleAyah();
  }

  /** Reorders within the slot, or returns the token to the bank when insertAt is omitted. */
  function moveTokenWithinSlot(ayah: number, uid: string, insertAt: number | null) {
    setScrambleAyahs((prev) => {
      const entry = prev[ayah];
      if (!entry || entry.isCorrect || entry.successFlash) return prev;
      const fromIndex = entry.slot.findIndex((item) => item.uid === uid);
      if (fromIndex === -1) return prev;

      if (insertAt === null) {
        return {
          ...prev,
          [ayah]: {
            ...entry,
            slot: entry.slot.filter((item) => item.uid !== uid),
            wrong: false,
            mismatchIndices: [],
          },
        };
      }

      const slot = [...entry.slot];
      const [token] = slot.splice(fromIndex, 1);
      const target = Math.min(insertAt, slot.length);
      slot.splice(target, 0, token);
      return { ...prev, [ayah]: { ...entry, slot } };
    });
  }

  function moveTokenToBank(ayah: number, uid: string) {
    setScrambleAyahs((prev) => {
      const entry = prev[ayah];
      if (!entry || entry.isCorrect || entry.successFlash) return prev;
      if (!entry.slot.some((item) => item.uid === uid)) return prev;
      return {
        ...prev,
        [ayah]: {
          ...entry,
          slot: entry.slot.filter((item) => item.uid !== uid),
          wrong: false,
          mismatchIndices: [],
        },
      };
    });
  }

  async function fetchAyahRange(
    surahId: number,
    startAyah: number,
    endAyah: number
  ): Promise<string[]> {
    const from = Math.min(startAyah, endAyah);
    const to = Math.max(startAyah, endAyah);
    const response = await fetch(
      `https://api.quran.com/api/v4/verses/by_chapter/${surahId}?fields=text_indopak&per_page=286`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch ayahs ${surahId}:${from}-${to}`);
    }
    const body = (await response.json()) as {
      verses?: Array<{ verse_number: number; text_indopak?: string }>;
    };
    const texts = (body.verses ?? [])
      .filter((verse) => verse.verse_number >= from && verse.verse_number <= to)
      .sort((a, b) => a.verse_number - b.verse_number)
      .map((verse) => (verse.text_indopak ?? '').trim())
      .filter(Boolean);
    if (!texts.length) {
      throw new Error(`No ayahs returned for ${surahId}:${from}-${to}`);
    }
    return texts;
  }

  function clearWrongAnswer(ayah: number) {
    clearTimeout(wrongResetTimers.current[ayah]);
    delete wrongResetTimers.current[ayah];
    setScrambleAyahs((prev) => {
      const entry = prev[ayah];
      if (!entry || !entry.wrong) return prev;
      return {
        ...prev,
        [ayah]: { ...entry, slot: [], wrong: false, mismatchIndices: [] },
      };
    });
  }

  function submitScrambleAyah(ayah: number) {
    const entry = scrambleAyahs[ayah];
    if (!entry || entry.isCorrect || entry.wrong || entry.successFlash || entry.loading || entry.error) return;
    if (entry.slot.length !== entry.solution.length) return;

    const result = checkEntry(entry);
    clearTimeout(wrongResetTimers.current[ayah]);
    delete wrongResetTimers.current[ayah];

    if (result.isCorrect) {
      const successCount = entry.successCount + 1;
      if (successCount >= successTarget) {
        setScrambleAyahs((prev) => ({
          ...prev,
          [ayah]: { ...entry, isCorrect: true, successCount, successFlash: false, wrong: false, mismatchIndices: [] },
        }));
      } else {
        // Hold the answer so the user sees it was right, then start the next repetition.
        setScrambleAyahs((prev) => ({
          ...prev,
          [ayah]: { ...entry, successCount, successFlash: true, wrong: false, mismatchIndices: [] },
        }));
        successResetTimers.current[ayah] = setTimeout(() => {
          delete successResetTimers.current[ayah];
          setScrambleAyahs((current) => {
            const currentEntry = current[ayah];
            if (!currentEntry || !currentEntry.successFlash) return current;
            return {
              ...current,
              [ayah]: { ...buildScrambleState(currentEntry.solution, 'w', currentEntry.latin), successCount: currentEntry.successCount },
            };
          });
        }, SUCCESS_RESET_MS);
      }
    } else {
      // Hold the wrong order so the user sees which positions are off, then reset it.
      wrongResetTimers.current[ayah] = setTimeout(() => {
        delete wrongResetTimers.current[ayah];
        setScrambleAyahs((current) => {
          const currentEntry = current[ayah];
          if (!currentEntry || !currentEntry.wrong) return current;
          return {
            ...current,
            [ayah]: { ...currentEntry, slot: [], wrong: false, mismatchIndices: [] },
          };
        });
      }, WRONG_RESET_MS);
      setScrambleAyahs((prev) => ({
        ...prev,
        [ayah]: { ...entry, wrong: true, mismatchIndices: result.mismatchIndices },
      }));
    }

    // Play the ayah on every submit — right or wrong — so the user hears it.
    setAudioPlayKey((prev) => prev + 1);
  }

  function submitOrderRange() {
    const entry = orderEntry;
    if (!entry || entry.isCorrect || entry.wrong || entry.successFlash || entry.loading || entry.error) return;
    if (entry.slot.length !== entry.solution.length) return;

    const result = checkEntry(entry);
    clearTimeout(orderResetTimer.current ?? undefined);
    orderResetTimer.current = null;

    if (result.isCorrect) {
      const successCount = entry.successCount + 1;
      if (successCount >= successTarget) {
        endRun();
        setOrderEntry({ ...entry, isCorrect: true, successCount, successFlash: false, wrong: false, mismatchIndices: [] });
        sendOrderResultToTelegram(orderAttempts + 1, elapsedMsNow());
      } else {
        // Hold the answer so the user sees it was right, then start the next repetition.
        setOrderEntry({ ...entry, successCount, successFlash: true, wrong: false, mismatchIndices: [] });
        orderResetTimer.current = setTimeout(() => {
          orderResetTimer.current = null;
          setOrderEntry((current) =>
            current && current.successFlash
              ? { ...buildScrambleState(current.solution, 'a', current.latin), successCount: current.successCount }
              : current
          );
        }, SUCCESS_RESET_MS);
      }
    } else {
      const firstAyah = Math.min(orderStartAyah, orderEndAyah);
      setOrderAttempts((prev) => prev + 1);
      // Order test punishes mistakes: each wrong attempt costs one earned success.
      setOrderPositionErrors((prev) => {
        const next = { ...prev };
        for (const index of result.mismatchIndices) {
          const ayahNumber = firstAyah + index;
          next[ayahNumber] = (next[ayahNumber] ?? 0) + 1;
        }
        return next;
      });
      orderResetTimer.current = setTimeout(() => {
        orderResetTimer.current = null;
        setOrderEntry((current) =>
          current && current.wrong
            ? { ...current, slot: [], wrong: false, mismatchIndices: [] }
            : current
        );
      }, ORDER_WRONG_RESET_MS);
      setOrderEntry({
        ...entry,
        successCount: Math.max(0, entry.successCount - 1),
        wrong: true,
        mismatchIndices: result.mismatchIndices,
      });
      sendOrderWrongToTelegram(entry, result.mismatchIndices);
    }

    // Play the range's first ayah so the user hears the starting point.
    playAyahAudio(orderSurahId, Math.min(orderStartAyah, orderEndAyah));
  }

  function resetOrderRange(surahId: number, startAyah?: number, endAyah?: number) {
    clearTimeout(orderResetTimer.current ?? undefined);
    orderResetTimer.current = null;
    setOrderSurahId(surahId);
    if (startAyah !== undefined) setOrderStartAyah(startAyah);
    if (endAyah !== undefined) setOrderEndAyah(endAyah);
    orderTelegramRef.current = false;
    setOrderAttempts(0);
    setOrderPositionErrors({});
    startRun();
  }

  function sendOrderWrongToTelegram(entry: ScrambleAyahState, mismatchIndices: number[]) {
    const firstAyah = Math.min(orderStartAyah, orderEndAyah);
    const lines = mismatchIndices.map((index) => {
      const ayahNumber = firstAyah + index;
      const placed = entry.slot[index]?.text ?? '';
      const expected = entry.solution[index] ?? '';
      const preview = (text: string) => (text.length > 40 ? `${text.slice(0, 40)}…` : text);
      return `- Position ${index + 1} (${orderSurah.name}: ${ayahNumber})\n  placed: ${preview(placed)}\n  should be: ${preview(expected)}`;
    });

    const message = [
      '<b>Remember Ayah Order — Wrong Answer</b>',
      '',
      `Surah: <b>${orderSurah.name}</b> (${firstAyah}–${Math.max(orderStartAyah, orderEndAyah)})`,
      `Attempt: <b>${orderAttempts + 1}</b>`,
      `Wrong positions: <b>${mismatchIndices.length}</b>`,
      '',
      ...lines,
    ].join('\n');

    void fetch('/api/telegram/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    }).catch(() => {});
  }

  function sendOrderResultToTelegram(attempts: number, elapsed: number) {
    if (orderTelegramRef.current) return;
    orderTelegramRef.current = true;

    const from = Math.min(orderStartAyah, orderEndAyah);
    const to = Math.max(orderStartAyah, orderEndAyah);
    const wrongAyahs = Object.entries(orderPositionErrors)
      .map(([ayah, count]) => ({ ayah: Number(ayah), count }))
      .sort((a, b) => b.count - a.count || a.ayah - b.ayah)
      .map(({ ayah, count }) => `- ${orderSurah.name}: ${ayah} — ${count}x misplaced`);

    const message = [
      '<b>Remember Ayah Order Result</b>',
      '',
      `Surah: <b>${orderSurah.name}</b> (${from}–${to})`,
      `Ayahs: <b>${to - from + 1}</b>`,
      `Attempts: <b>${attempts}</b>`,
      `Result: <b>Correct</b>`,
      `Duration: <b>${formatDuration(elapsed)}</b>`,
      ...(perAyahLines('Urutan ').length
        ? ['', '<b>Time on this range</b>', ...perAyahLines('Urutan ')]
        : []),
      ...(wrongAyahs.length ? ['', '<b>Ayahs misplaced in wrong attempts</b>', ...wrongAyahs] : []),
    ].join('\n');

    void fetch('/api/telegram/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    }).catch(() => {});
  }

  function playAyahAudio(surahId: number, ayah: number) {
    void (async () => {
      try {
        const ayahData = await fetchAyahByReference(`${surahId}:${ayah}`);
        const current = questionAudioRef.current;
        if (current) {
          current.pause();
          current.src = '';
        }
        const audio = new Audio(getAlafasyAudioUrl(ayahData.number));
        questionAudioRef.current = audio;
        void audio.play().catch(() => {});
      } catch {
        // Audio is best-effort; dragging and submitting still work without it.
      }
    })();
  }

  function moveOrderToken(uid: string, target: number | 'bank') {
    if (orderEntry?.isCorrect || orderEntry?.successFlash) return;
    clearTimeout(orderResetTimer.current ?? undefined);
    orderResetTimer.current = null;
    setOrderEntry((current) => (current ? withTokenMoved(current, uid, target) : current));

    // Clicking or dragging an ayah plays it, so you hear what you are moving (uids are `a-<offset>`).
    const offset = Number(uid.split('-')[1]);
    if (Number.isFinite(offset)) {
      playAyahAudio(orderSurahId, Math.min(orderStartAyah, orderEndAyah) + offset);
    }
  }

  function clearOrderWrong() {
    clearTimeout(orderResetTimer.current ?? undefined);
    orderResetTimer.current = null;
    setOrderEntry((current) =>
      current && current.wrong
        ? { ...current, slot: [], wrong: false, mismatchIndices: [] }
        : current
    );
  }

  useEffect(() => {
    if (mode !== 'order') return;
    void loadOrderRange(orderSurahId, orderStartAyah, orderEndAyah);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, orderSurahId, orderStartAyah, orderEndAyah]);

  useEffect(() => {
    const audio = questionAudioRef.current;
    if (mode !== 'order' && audio) {
      audio.pause();
      audio.src = '';
      questionAudioRef.current = null;
    }
  }, [mode]);

  function resetScrambleRun(surahId: number) {
    Object.values(wrongResetTimers.current).forEach((timer) => clearTimeout(timer));
    wrongResetTimers.current = {};
    Object.values(successResetTimers.current).forEach((timer) => clearTimeout(timer));
    successResetTimers.current = {};
    setScrambleSurahId(surahId);
    setScrambleAyahIndex(0);
    setScrambleAyahs({});
    scrambleTelegramRef.current = false;
    startRun();
  }

  useEffect(() => {
    if (mode !== 'scramble') return;
    void ensureScrambleAyah(scrambleSurahId, scrambleAyah);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, scrambleSurahId, scrambleAyah]);

  useEffect(() => {
    const wrongTimers = wrongResetTimers.current;
    const successTimers = successResetTimers.current;
    return () => {
      Object.values(wrongTimers).forEach((timer) => clearTimeout(timer));
      Object.values(successTimers).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    if (mode !== 'scramble') return;
    if (scrambleAyahs[scrambleAyah]?.isCorrect) return;
    markKey(`Ayah ${scrambleAyah}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, scrambleSurahId, scrambleAyah]);

  useEffect(() => {
    if (mode !== 'order') return;
    markKey(`Urutan ${Math.min(orderStartAyah, orderEndAyah)}–${Math.max(orderStartAyah, orderEndAyah)}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, orderSurahId, orderStartAyah, orderEndAyah]);

  useEffect(() => {
    if (mode !== 'scramble') return;
    const total = scrambleSurah.totalAyah;
    const allCorrect = Array.from({ length: total }, (_, idx) => scrambleAyahs[idx + 1]?.isCorrect === true).every(Boolean);
    if (!allCorrect || scrambleTelegramRef.current) return;

    endRun();
    scrambleTelegramRef.current = true;
    const perAyah = perAyahLines('Ayah ');
    const message = [
      '<b>Remember Surah Scramble Result</b>',
      '',
      `Surah: <b>${scrambleSurah.name}</b> (1–${total})`,
      `Total Question: <b>${total}</b>`,
      `Correct: <b>${total}</b>`,
      `Failed: <b>0</b>`,
      `Duration: <b>${formatDuration(elapsedMsNow())}</b>`,
      ...(perAyah.length ? ['', '<b>Time per ayah</b>', ...perAyah] : []),
    ].join('\n');

    void fetch('/api/telegram/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, scrambleAyahs, scrambleSurah]);

  useEffect(() => {
    if (mode !== 'question' || !activeQuestion) return;
    markKey(`Q${currentQuestionIndex + 1}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, activeQuestion?.id, currentQuestionIndex]);

  function buildResultSummary(questions: typeof generatedQuestions) {
    const total = questions.length;
    const correct = questions.filter((q) => q.selectedOptionKey === q.correctOptionKey).length;
    const failed = total - correct;
    return { total, correct, failed };
  }

  function buildSelectedRangesText() {
    if (items.length === 0) return '';
    const lines = items.map((item) => {
      if (item.startAyah === item.endAyah) return `- ${item.surahName}: ${item.startAyah}`;
      return `- ${item.surahName}: ${item.startAyah}–${item.endAyah}`;
    });
    return ['','<b>Selected ranges</b>', ...lines].join('\n');
  }

  function buildFailedAyahsText(questions: typeof generatedQuestions) {
    const failedQuestions = questions.filter(
      (question) => question.selectedOptionKey !== question.correctOptionKey
    );
    if (failedQuestions.length === 0) return '';

    const lines = failedQuestions.map(
      (question) => `- ${question.surahName}: ${question.ayah}`
    );
    return ['', '<b>Failed ayahs</b>', ...lines].join('\n');
  }

  async function sendResultToTelegram(questions: typeof generatedQuestions) {
    if (hasSentTelegramResultRef.current) return;

    const result = buildResultSummary(questions);
    const perQuestion = perAyahLines('Q');
    const message = [
      '<b>Remember Ayah Quiz Result</b>',
      '',
      `Total Question: <b>${result.total}</b>`,
      `Correct: <b>${result.correct}</b>`,
      `Failed: <b>${result.failed}</b>`,
      `Duration: <b>${formatDuration(elapsedMsNow())}</b>`,
      ...(perQuestion.length ? ['', '<b>Time per question</b>', ...perQuestion] : []),
      buildSelectedRangesText(),
      buildFailedAyahsText(questions),
    ].join('\n');

    setIsSendingResult(true);
    setTelegramError(null);
    try {
      const response = await fetch('/api/telegram/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error('Failed to send result to Telegram.');
      }

      setHasSentTelegramResult(true);
      hasSentTelegramResultRef.current = true;
    } catch (error) {
      setTelegramError(error instanceof Error ? error.message : 'Failed to send Telegram result.');
    } finally {
      setIsSendingResult(false);
    }
  }

  function revealAnswer(
    questionId: string,
    isFinalQuestion: boolean,
    selectedOptionKey?: string,
    correctOptionKey?: string
  ) {
    setGeneratedQuestions((prev) => {
      const next = prev.map((question) =>
        question.id === questionId ? { ...question, isRevealed: true } : question
      );
      if (isFinalQuestion && !hasSentTelegramResultRef.current) {
        endRun();
        void sendResultToTelegram(next);
      }
      return next;
    });

    if (
      selectedOptionKey &&
      correctOptionKey &&
      selectedOptionKey !== correctOptionKey
    ) {
      void playAyahAudioByKey(correctOptionKey);
    }
  }

  const totalMemorized = items.length;
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion =
    generatedQuestions.length === 0 || currentQuestionIndex === generatedQuestions.length - 1;

  /** One toast for any repetition success, whichever test is running */
  const flashMessage =
    mode === 'scramble' && scrambleEntry?.successFlash
      ? `Correct! Success ${scrambleEntry.successCount} / ${successTarget}`
      : mode === 'order' && orderEntry?.successFlash
        ? `Correct! Success ${orderEntry.successCount} / ${successTarget}`
        : '';

  /** Order bank: only the first batch of 5 still-unplaced ayahs at a time, by range position */
  const orderBank = orderEntry ? bankOf(orderEntry) : [];
  const orderChunkOf = (uid: string) => Math.floor(Number(uid.split('-')[1]) / ORDER_BANK_PAGE_SIZE);
  const orderChunk = orderBank.length ? Math.min(...orderBank.map((token) => orderChunkOf(token.uid))) : 0;
  const orderChunkCount = Math.ceil((orderEntry?.solution.length ?? 0) / ORDER_BANK_PAGE_SIZE);
  /** Auto-check flagged mistakes in a finished batch; blocks the next batch until fixed */
  const orderBatchError =
    !!orderEntry && !orderEntry.wrong && !orderEntry.isCorrect && orderEntry.mismatchIndices.length > 0;
  const orderBankVisible =
    !orderEntry || orderEntry.wrong || orderEntry.isCorrect || orderBatchError
      ? []
      : orderBank.filter((token) => orderChunkOf(token.uid) === orderChunk);

  return (
    <main className="min-h-screen bg-[#f8f5ef] px-4 py-8 md:px-8">
      {flashMessage ? <SuccessToast message={flashMessage} /> : null}
      <section className="mx-auto w-full max-w-4xl space-y-6 rounded-2xl bg-white p-6 shadow-sm md:p-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold text-[#2e4f4f] md:text-3xl">
            Remember Specific Ayah
          </h1>
          <p className="text-sm text-gray-600 md:text-base">
            Pick surah and ayah, then save your memorization progress.
          </p>
          {elapsedMs > 0 || runActive ? (
            <p className="text-sm text-gray-500">
              {runActive ? 'Elapsed' : 'Finished in'}: <strong>{formatDuration(elapsedMs)}</strong>
            </p>
          ) : null}
        </header>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Test mode">
          {([
            { id: 'question', label: 'Question' },
            { id: 'scramble', label: 'Susun Ayat' },
            { id: 'order', label: 'Urutan Ayat' },
          ] as const).map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={mode === option.id}
              onClick={() => {
                setMode(option.id);
                startRun();
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                mode === option.id
                  ? 'bg-[#4a8c88] text-white'
                  : 'border border-[#4a8c88] text-[#2e4f4f] hover:bg-[#eef6f5]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <span>Repeat until correct</span>
          <input
            type="number"
            min={1}
            max={20}
            value={repeatCount}
            onChange={(event) => setRepeatCount(Number(event.target.value) || 1)}
            className="w-20 rounded-lg border border-gray-300 px-3 py-1 outline-none focus:border-[#4a8c88]"
          />
          <span className="text-xs text-gray-500">x — an ayah counts only after this many right answers.</span>
        </label>

        {mode === 'order' ? (
          <section className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <label className="space-y-2">
                <span className="block text-sm font-medium text-gray-700">Surah</span>
                <select
                  value={orderSurahId}
                  onChange={(event) => {
                    const surahId = Number(event.target.value);
                    const total =
                      SURAH_OPTIONS.find((item) => item.id === surahId)?.totalAyah ?? 1;
                    resetOrderRange(surahId, 1, Math.min(3, total));
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#4a8c88]"
                >
                  {SURAH_OPTIONS.map((surah) => (
                    <option key={surah.id} value={surah.id}>
                      {surah.id}. {surah.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                <span className="block text-sm font-medium text-gray-700">Start Ayah</span>
                <select
                  value={orderStartAyah}
                  onChange={(event) => {
                    setOrderStartAyah(Number(event.target.value));
                    startRun();
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#4a8c88]"
                >
                  {orderAyahOptions.map((ayah) => (
                    <option key={ayah} value={ayah}>
                      Ayah {ayah}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2">
                <span className="block text-sm font-medium text-gray-700">End Ayah</span>
                <select
                  value={orderEndAyah}
                  onChange={(event) => {
                    setOrderEndAyah(Number(event.target.value));
                    startRun();
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#4a8c88]"
                >
                  {orderAyahOptions.map((ayah) => (
                    <option key={ayah} value={ayah}>
                      Ayah {ayah}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {orderEntry?.loading ? (
              <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
                Loading ayahs...
              </p>
            ) : orderEntry?.error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {orderEntry.error}
              </p>
            ) : orderEntry ? (
              <div className="space-y-4 rounded-lg border border-gray-200 p-4">
                <div
                  className="min-h-[88px] rounded-md border border-gray-200 bg-gray-50 p-3"
                  onDragOver={(event) => {
                    if (!orderEntry.isCorrect) event.preventDefault();
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    const uid = event.dataTransfer.getData('text/plain');
                    if (uid && !orderEntry.isCorrect) moveOrderToken(uid, orderEntry.slot.length);
                  }}
                >
                  {orderEntry.slot.length === 0 ? (
                    <p className="py-4 text-center text-xs text-gray-400">
                      Tap or drag the ayahs below to order them from first to last
                    </p>
                  ) : (
                    <ol className="space-y-2">
                      {orderEntry.slot.map((token, index) => (
                        <li
                          key={token.uid}
                          draggable={!orderEntry.isCorrect}
                          onDragStart={(event) => {
                            event.dataTransfer.setData('text/plain', token.uid);
                            event.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragOver={(event) => {
                            if (!orderEntry.isCorrect) event.preventDefault();
                          }}
                          onDrop={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            const uid = event.dataTransfer.getData('text/plain');
                            if (uid && uid !== token.uid) moveOrderToken(uid, index);
                          }}
                          onClick={() => moveOrderToken(token.uid, 'bank')}                          className={`flex cursor-grab items-start gap-2 rounded-md border p-2 active:cursor-grabbing ${
                            orderEntry.isCorrect || orderEntry.successFlash
                              ? 'border-green-500 bg-green-50'
                              : orderEntry.mismatchIndices.includes(index)
                                ? 'border-red-500 bg-red-50'
                                : 'border-gray-300 bg-white hover:border-[#4a8c88]'
                          }`}
                        >
                          <span className="mt-1 min-w-5 rounded bg-gray-100 px-1 text-center text-xs font-semibold text-gray-600">
                            {index + 1}
                          </span>
                          <div className="flex-1">
                            <p
                              dir="rtl"
                              className="font-quran-indopak text-xl leading-[2.2] whitespace-pre-line text-gray-900 sm:text-2xl"
                            >
                              {token.text}
                            </p>
                            {orderEntry.latin[Number(token.uid.split('-')[1])] ? (
                              <p className="mt-1 text-xs italic text-gray-500">
                                {orderEntry.latin[Number(token.uid.split('-')[1])]}
                              </p>
                            ) : null}
                            {orderEntry.mismatchIndices.includes(index) ? (
                              <p className="mt-1 text-xs font-medium text-red-700" dir="ltr">
                                Belongs at position {Number(token.uid.split('-')[1]) + 1} —{' '}
                                {orderSurah.name} ayah{' '}
                                {Math.min(orderStartAyah, orderEndAyah) + Number(token.uid.split('-')[1])}
                              </p>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                {!orderEntry.isCorrect && !orderEntry.successFlash && !orderEntry.wrong && orderBank.length > 0 && (
                  <div
                    className="space-y-2"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      const uid = event.dataTransfer.getData('text/plain');
                      if (uid) moveOrderToken(uid, 'bank');
                    }}
                  >
                    {orderBankVisible.map((token) => (
                      <button
                        key={token.uid}
                        type="button"
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData('text/plain', token.uid);
                          event.dataTransfer.effectAllowed = 'move';
                        }}
                        onClick={() => moveOrderToken(token.uid, orderEntry.slot.length)}
                        className="block w-full cursor-grab rounded-md border border-gray-300 bg-white p-2 text-left hover:border-[#4a8c88] active:cursor-grabbing"
                      >
                        <span
                          dir="rtl"
                          className="font-quran-indopak block text-xl leading-[2.2] whitespace-pre-line text-gray-900 sm:text-2xl"
                        >
                          {token.text}
                        </span>
                        {orderEntry.latin[Number(token.uid.split('-')[1])] ? (
                          <span className="mt-1 block text-xs italic text-gray-500">
                            {orderEntry.latin[Number(token.uid.split('-')[1])]}
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                )}

                {orderChunk + 1 < orderChunkCount ? (
                  orderBatchError ? (
                    <p className="text-xs text-red-700">
                      Check the ayahs in red before the next batch appears — drag the others in,
                      then submit.
                    </p>
                  ) : (
                    <p className="text-xs text-gray-500">
                      Batch {orderChunk + 1} of {orderChunkCount} — place these{' '}
                      {orderBankVisible.length} to reveal the next {ORDER_BANK_PAGE_SIZE}.
                    </p>
                  )
                ) : null}

                {orderEntry.isCorrect ? (
                  <p className="text-xs text-green-700">
                    Correct {successTarget}x. The ayahs are in order.
                  </p>
                ) : orderEntry.wrong ? (
                  <div className="space-y-2">
                    <p className="text-xs text-red-700">
                      Not quite — ayahs in red are out of place. Resetting in{' '}
                      {Math.round(ORDER_WRONG_RESET_MS / 1000)}s.
                    </p>
                    <button
                      type="button"
                      onClick={clearOrderWrong}
                      className="rounded-md border border-red-300 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Reset now
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">
                    {orderEntry.slot.length} / {orderEntry.solution.length} ayahs placed — success{' '}
                    {orderEntry.successCount} / {successTarget} (a wrong try costs one)
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={replayQuestionAudio}
                    className="rounded-md border border-[#4a8c88] px-3 py-1 text-xs font-medium text-[#2e4f4f] hover:bg-[#eef6f5]"
                  >
                    Replay audio
                  </button>
                  <button
                    type="button"
                    onClick={submitOrderRange}
                    disabled={
                      orderEntry.isCorrect ||
                      orderEntry.successFlash ||
                      orderEntry.wrong ||
                      orderEntry.slot.length !== orderEntry.solution.length
                    }
                    className="rounded-md bg-[#4a8c88] px-3 py-1 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Submit
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        ) : mode === 'scramble' ? (
          <section className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="block text-sm font-medium text-gray-700">Surah</span>
                <select
                  value={scrambleSurahId}
                  onChange={(event) => resetScrambleRun(Number(event.target.value))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#4a8c88]"
                >
                  {SURAH_OPTIONS.map((surah) => (
                    <option key={surah.id} value={surah.id}>
                      {surah.id}. {surah.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="space-y-2 self-end text-sm text-gray-600">
                <p>
                  Ayah <strong>{scrambleAyah}</strong> of <strong>{scrambleSurah.totalAyah}</strong>
                </p>
                {scrambleEntry && !scrambleEntry.loading ? (
                  <p className="text-xs text-gray-600">
                    Success <strong>{scrambleEntry.successCount}</strong> / {successTarget}
                  </p>
                ) : null}
                <p className="text-xs text-gray-500">
                  Next unlocks after you get this ayah right {successTarget}x.
                </p>
              </div>
            </div>

            {scrambleEntry?.loading ? (
              <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
                Loading words...
              </p>
            ) : scrambleEntry?.error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {scrambleEntry.error}
              </p>
            ) : scrambleEntry ? (
              <div className="space-y-4 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500">
                    Ayah {scrambleAyah} — {scrambleSurah.name}
                  </span>
                  {scrambleEntry.slot.length > 0 ? (
                    <span className="text-xs text-gray-400">
                      {scrambleEntry.slot.length} / {scrambleEntry.solution.length}
                    </span>
                  ) : null}
                </div>
                <div
                  className="min-h-[88px] rounded-md border border-gray-200 bg-gray-50 p-3"
                  onDragOver={(event) => {
                    if (!scrambleEntry.isCorrect && !scrambleEntry.successFlash) event.preventDefault();
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    const uid = event.dataTransfer.getData('text/plain');
                    if (!uid || scrambleEntry.isCorrect || scrambleEntry.successFlash) return;
                    const inSlot = scrambleEntry.slot.some((token) => token.uid === uid);
                    if (inSlot) dropScrambleToken(scrambleAyah, uid, 'reorder', scrambleEntry.slot.length);
                    else dropScrambleToken(scrambleAyah, uid, 'slot');
                  }}
                >
                  {scrambleEntry.slot.length === 0 ? (
                    <p className="py-4 text-center text-xs text-gray-400">
                      Tap or drag the words below to build the ayah
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2" dir="rtl">
                      {scrambleEntry.slot.map((token, index) => (
                        <button
                          key={token.uid}
                          type="button"
                          draggable={!scrambleEntry.isCorrect && !scrambleEntry.successFlash}
                          onDragStart={(event) => {
                            event.dataTransfer.setData('text/plain', token.uid);
                            event.dataTransfer.effectAllowed = 'move';
                          }}
                          onDragOver={(event) => {
                            if (!scrambleEntry.isCorrect && !scrambleEntry.successFlash) event.preventDefault();
                          }}
                          onDrop={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            const uid = event.dataTransfer.getData('text/plain');
                            if (!uid || scrambleEntry.isCorrect || scrambleEntry.successFlash || uid === token.uid) return;
                            const fromSlot = scrambleEntry.slot.some((item) => item.uid === uid);
                            if (fromSlot) dropScrambleToken(scrambleAyah, uid, 'reorder', index);
                            else dropScrambleToken(scrambleAyah, uid, 'slot', index);
                          }}
                          onClick={() => {
                            moveTokenToBank(scrambleAyah, token.uid);
                            playCurrentScrambleAyah();
                          }}
                          disabled={scrambleEntry.isCorrect || scrambleEntry.successFlash}
                          aria-label={`Remove word ${index + 1}`}
                          className={`cursor-grab rounded-md border px-3 py-1 font-quran-indopak text-2xl leading-[2] active:cursor-grabbing ${
                            scrambleEntry.isCorrect || scrambleEntry.successFlash
                              ? 'border-green-500 bg-green-50'
                              : scrambleEntry.mismatchIndices.includes(index)
                                ? 'border-red-500 bg-red-50'
                                : 'border-gray-300 bg-white hover:border-[#4a8c88]'
                          } disabled:cursor-default`}
                        >
                          {token.text}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {scrambleEntry.latin[0] ? (
                  <p className="rounded-md border border-gray-200 bg-gray-50 p-2 text-xs italic text-gray-600">
                    {scrambleEntry.latin[0]}
                  </p>
                ) : null}

                {!scrambleEntry.isCorrect && !scrambleEntry.successFlash && !scrambleEntry.wrong && bankOf(scrambleEntry).length > 0 && (
                  <div
                    className="flex flex-wrap gap-2"
                    dir="rtl"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      const uid = event.dataTransfer.getData('text/plain');
                      if (!uid) return;
                      if (scrambleEntry.slot.some((token) => token.uid === uid)) {
                        dropScrambleToken(scrambleAyah, uid, 'bank');
                      }
                    }}
                  >
                    {bankOf(scrambleEntry).map((token) => (
                      <button
                        key={token.uid}
                        type="button"
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData('text/plain', token.uid);
                          event.dataTransfer.effectAllowed = 'move';
                        }}
                        onClick={() => {
                          moveTokenToSlot(scrambleAyah, token.uid);
                          playCurrentScrambleAyah();
                        }}
                        className="cursor-grab rounded-md border border-gray-300 bg-white px-3 py-1 font-quran-indopak text-2xl leading-[2] hover:border-[#4a8c88] active:cursor-grabbing"
                      >
                        {token.text}
                      </button>
                    ))}
                  </div>
                )}

                {scrambleEntry.isCorrect ? (
                  <p className="text-xs text-green-700">
                    Correct {successTarget}x. This ayah is done.
                  </p>
                ) : scrambleEntry.wrong ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-xs text-red-700">
                      Not quite — words in red are out of place. Resetting in{' '}
                      {Math.round(WRONG_RESET_MS / 1000)}s so you can order it again.
                    </p>
                    <button
                      type="button"
                      onClick={() => clearWrongAnswer(scrambleAyah)}
                      className="rounded-md border border-red-300 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Reset now
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">
                    {scrambleEntry.slot.length} / {scrambleEntry.solution.length} words placed
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setScrambleAyahIndex((prev) => Math.max(0, prev - 1))}
                      disabled={scrambleAyahIndex === 0}
                      className="rounded-md border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={replayQuestionAudio}
                      disabled={!scrambleEntry.isCorrect}
                      className="rounded-md border border-[#4a8c88] px-3 py-1 text-xs font-medium text-[#2e4f4f] hover:bg-[#eef6f5] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Replay audio
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => submitScrambleAyah(scrambleAyah)}
                      disabled={
                        scrambleEntry.isCorrect ||
                        scrambleEntry.successFlash ||
                        scrambleEntry.wrong ||
                        scrambleEntry.slot.length !== scrambleEntry.solution.length
                      }
                      className="rounded-md bg-[#4a8c88] px-3 py-1 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Submit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setScrambleAyahIndex((prev) =>
                          Math.min(scrambleSurah.totalAyah - 1, prev + 1)
                        )
                      }
                      disabled={
                        !scrambleEntry.isCorrect ||
                        scrambleAyahIndex >= scrambleSurah.totalAyah - 1
                      }
                      className="rounded-md bg-[#4a8c88] px-3 py-1 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        ) : (
        <>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="block text-sm font-medium text-gray-700">Surah</span>
            <select
              value={selectedSurahId}
              onChange={(event) => {
                setSelectedSurahId(Number(event.target.value));
                setSelectedStartAyah(1);
                setSelectedEndAyah(1);
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#4a8c88]"
            >
              {SURAH_OPTIONS.map((surah) => (
                <option key={surah.id} value={surah.id}>
                  {surah.id}. {surah.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="block text-sm font-medium text-gray-700">Start Ayah</span>
            <select
              value={selectedStartAyah}
              onChange={(event) => setSelectedStartAyah(Number(event.target.value))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#4a8c88]"
            >
              {ayahOptions.map((ayah) => (
                <option key={ayah} value={ayah}>
                  Ayah {ayah}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="block text-sm font-medium text-gray-700">End Ayah</span>
            <select
              value={selectedEndAyah}
              onChange={(event) => setSelectedEndAyah(Number(event.target.value))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#4a8c88]"
            >
              {ayahOptions.map((ayah) => (
                <option key={ayah} value={ayah}>
                  Ayah {ayah}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="block text-sm font-medium text-gray-700">
              Number of questions to generate
            </span>
            <input
              type="number"
              min={1}
              value={questionCount}
              onChange={(event) => setQuestionCount(Number(event.target.value))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#4a8c88]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={addMemorizedAyahRange}
            className="rounded-lg bg-[#4a8c88] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3f7a76]"
          >
            Save Ayah
          </button>
          <button
            type="button"
            onClick={generateQuestions}
            disabled={isGeneratingQuestions}
            className="rounded-lg border border-[#4a8c88] px-5 py-2 text-sm font-semibold text-[#2e4f4f] hover:bg-[#eef6f5]"
          >
            {isGeneratingQuestions ? 'Generating...' : 'Generate Questions'}
          </button>
          <p className="text-sm text-gray-600">
            Total saved ayah: <strong>{totalMemorized}</strong>
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[#2e4f4f]">Saved Ayahs</h2>

          {items.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
              No ayah saved yet. Start with one ayah today.
            </p>
          ) : (
            <ul className="space-y-2">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 rounded-lg border border-gray-200 p-4 md:flex-row md:items-start md:justify-between"
                >
                  <div className="space-y-1">
                    <p className="font-medium text-gray-800">
                      {item.surahName} - Ayah {item.startAyah}
                      {item.endAyah !== item.startAyah ? ` to ${item.endAyah}` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="self-start rounded-md border border-red-300 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[#2e4f4f]">Generated Questions</h2>
          {generatedQuestions.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
              Click Generate Questions to create quiz ayahs from your saved ranges.
            </p>
          ) : (
            <div className="space-y-4 text-sm text-gray-700">
              {activeQuestion ? (
                <div key={activeQuestion.id} className="rounded-lg border border-gray-200 p-4">
                  <p className="mb-1 text-xs font-medium text-gray-500">
                    Question {currentQuestionIndex + 1} of {generatedQuestions.length}
                  </p>
                  <p className="mb-3 font-semibold text-gray-800">
                    {activeQuestion.ruleType === 'previous'
                      ? 'Choose the answer text: previous ayah'
                      : 'Choose the answer text: next ayah'}
                  </p>

                  <div className="mb-2 flex justify-end">
                    <button
                      type="button"
                      onClick={replayQuestionAudio}
                      className="rounded-md border border-[#4a8c88] px-3 py-1 text-xs font-medium text-[#2e4f4f] hover:bg-[#eef6f5]"
                    >
                      Replay audio
                    </button>
                  </div>

                  <div className="mb-4 rounded-md border border-gray-200 p-2">
                    <p
                      dir="rtl"
                      className="font-quran-hafs text-center text-3xl leading-[2.35] whitespace-pre-line font-semibold tracking-normal text-gray-900 sm:text-4xl"
                    >
                      {activeQuestion.questionText}
                    </p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    {activeQuestion.options.map((option) => {
                      const optionKey = `${option.surahId}:${option.ayah}`;
                      const isSelected = activeQuestion.selectedOptionKey === optionKey;
                      const isCorrect = activeQuestion.correctOptionKey === optionKey;
                      const showCorrect = activeQuestion.isRevealed === true && isCorrect;
                      const showWrong =
                        activeQuestion.isRevealed === true && isSelected && !isCorrect;

                      return (
                        <button
                          key={`${activeQuestion.id}-${optionKey}`}
                          type="button"
                          onClick={() => selectAnswer(activeQuestion.id, optionKey)}
                          disabled={activeQuestion.isRevealed === true}
                          className={`rounded-md border p-2 text-left transition ${
                            showCorrect
                              ? 'border-green-500 bg-green-50'
                              : showWrong
                                ? 'border-red-500 bg-red-50'
                                : isSelected
                                  ? 'border-[#4a8c88] bg-[#eef6f5]'
                                  : 'border-gray-200 hover:border-[#4a8c88]'
                          } disabled:cursor-not-allowed disabled:opacity-90`}
                        >
                          <p
                            dir="rtl"
                            className="font-quran-hafs text-center text-2xl leading-[2.25] whitespace-pre-line font-medium tracking-normal text-gray-900 sm:text-3xl"
                          >
                            {option.text}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {activeQuestion.isRevealed === true ? (
                    <p className="mt-3 text-xs text-gray-600">
                      Correct answer is highlighted in green.
                    </p>
                  ) : null}

                  <div className="mt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))
                      }
                      disabled={isFirstQuestion}
                      className="rounded-md border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Previous
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        (() => {
                          if (!activeQuestion.isRevealed) {
                            revealAnswer(
                              activeQuestion.id,
                              isLastQuestion,
                              activeQuestion.selectedOptionKey,
                              activeQuestion.correctOptionKey
                            );
                            return;
                          }
                          setCurrentQuestionIndex((prev) =>
                            Math.min(generatedQuestions.length - 1, prev + 1)
                          );
                        })()
                      }
                      disabled={isLastQuestion && activeQuestion.isRevealed === true}
                      className="rounded-md bg-[#4a8c88] px-3 py-1 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {activeQuestion.isRevealed ? 'Next' : 'Reveal'}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          )}
          {generationError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {generationError}
            </p>
          ) : null}
          {telegramError ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
              {telegramError}
            </p>
          ) : null}
          {isSendingResult ? (
            <p className="text-xs text-gray-500">Sending result to Telegram...</p>
          ) : null}
        </section>
        </>
        )}
      </section>
    </main>
  );
}
