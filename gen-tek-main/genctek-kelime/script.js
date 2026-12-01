"use strict";

// =========================================================================
// 1. CONSTANTS, ALPHABETS, RANKS, ACHIEVEMENTS & LOCALIZATION
// =========================================================================
const MAX_ATTEMPTS = 5;
const WORD_LEN = 5;
const CLASSIC_SCORE = 1000;
const CLASSIC_PENALTY = 150;
const HARD_SCORE = 1500;
const HARD_PENALTY = 200;

const COST_HINT = 150;
const COST_REVEAL = 250;
const COST_DEAD = 100;
const COST_SENTENCE = 200;
const COST_RADAR = 120;

const BLITZ_START_SEC = 90;
const BLITZ_MAX_SEC = 120;
const BLITZ_SOLVE_BONUS_SEC = 15;
const BLITZ_FAIL_PENALTY_SEC = 10;

const PROFILE_STORAGE_KEY = "wordle_cefr_profile_v2";
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const DAILY_LEVEL_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2", "MIX"];
const THEMES = ["noir", "paper", "terminal", "amber"];

const ALPHABETS = {
  TR: new Set("ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ".split("")),
  EN: new Set("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""))
};

const VOWELS = {
  TR: new Set("AEIİOÖUÜ".split("")),
  EN: new Set("AEIOU".split(""))
};

const KEYBOARD_LAYOUTS = {
  TR: [
    ["E", "R", "T", "Y", "U", "I", "O", "P", "Ğ", "Ü"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ş", "İ"],
    ["ENTER", "Z", "C", "V", "B", "N", "M", "Ö", "Ç", "BACK"]
  ],
  EN: [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACK"]
  ]
};

const STATUS_RANK = { unused: 0, absent: 1, present: 2, correct: 3 };

const RANKS = [
  { xp: 0, TR: "ÇIRAK", EN: "NOVICE" },
  { xp: 300, TR: "KAŞİF", EN: "EXPLORER" },
  { xp: 900, TR: "KELİME AVCISI", EN: "WORD HUNTER" },
  { xp: 2000, TR: "DİL USTASI", EN: "LEXICON MASTER" },
  { xp: 4000, TR: "FİLOLOG", EN: "PHILOLOGIST" },
  { xp: 7500, TR: "CEFR EFENDİSİ", EN: "CEFR GRANDMASTER" }
];

const ACHIEVEMENTS_DEF = [
  { id: "FIRST_WIN", TR: ["İlk Zafer", "İlk kelimeni başarıyla çözdün."], EN: ["First Blood", "Solve your first word."] },
  { id: "SNIPER_1", TR: ["Keskin Nişancı", "İlk denemede doğru kelimeyi bul."], EN: ["One-Shot Sniper", "Solve a word on attempt 1."] },
  { id: "NO_JOKER", TR: ["Saf Zeka", "Hiç joker kullanmadan bir tur kazan."], EN: ["Pure Intellect", "Win a round with zero jokers."] },
  { id: "STREAK_5", TR: ["Ateş Hattı", "5 kelimelik galibiyet serisine ulaş."], EN: ["On Fire", "Reach a 5-word win streak."] },
  { id: "HARD_WIN", TR: ["Demir Disiplin", "Zor Modda bir kelime çöz."], EN: ["Iron Discipline", "Win a round in Hard Mode."] },
  { id: "BLITZ_5", TR: ["Hız Şeytanı", "Tek Blitz 90s turunda en az 5 kelime çöz."], EN: ["Speed Demon", "Solve 5+ words in one Blitz run."] },
  { id: "BILINGUAL", TR: ["Çift Dilli", "Hem TR hem EN havuzundan kelime çöz."], EN: ["Bilingual", "Solve words in both TR and EN."] },
  { id: "C2_SCHOLAR", TR: ["C2 Bilgini", "C2 seviyesinde bir kelimeyi çöz."], EN: ["C2 Scholar", "Solve a C2-level word."] },
  { id: "COLLECTOR_25", TR: ["Koleksiyoncu", "25 farklı kelime keşfet."], EN: ["Collector", "Discover 25 unique words."] },
  { id: "LAST_BREATH", TR: ["Son Nefes", "5. denemede son anda kurtul."], EN: ["Last Breath", "Win on your very 5th attempt."] }
];

const UI_TEXT = {
  TR: {
    scoreLabel: "PUAN",
    streakLabel: "SERİ",
    vaultLabel: "HAZNE",
    vaultBtn: "[ SÖZLÜK ]",
    statsBtn: "[ İSTATİSTİK ]",
    themePrefix: "TEMA",
    soundOn: "[ SES: AÇIK ]",
    soundOff: "[ SES: KAPALI ]",
    modes: { classic: "KLASİK", daily: "GÜNLÜK", hard: "ZOR MOD", blitz: "BLITZ 90s" },
    hintBtn: `İPUCU (-${COST_HINT}P)`,
    revealBtn: `HARF AL (-${COST_REVEAL}P)`,
    deadBtn: `ÖLÜ ELE (-${COST_DEAD}P)`,
    sentenceBtn: `ÖRNEK (-${COST_SENTENCE}P)`,
    radarBtn: `RADAR (-${COST_RADAR}P)`,
    hintTitle: `Terim İpucu (-${COST_HINT}P)`,
    revealTitle: `Harf Al (-${COST_REVEAL}P)`,
    deadTitle: `Ölü Harfleri Ele (-${COST_DEAD}P)`,
    sentenceTitle: `Örnek Cümle (-${COST_SENTENCE}P)`,
    radarTitle: `Harf Radarı (-${COST_RADAR}P)`,
    newWordBtn: "[ YENİ KELİME ]",
    nextDailyBtn: (lv) => `[ SONRAKİ GÜNLÜK (${lv}) ]`,
    switchClassicBtn: "[ KLASİK MODA GEÇ ]",
    dailyDoneStatus: (lv, nextLv) => nextLv
      ? `Sistem: Bugünün ${lv} günlük kelimesi tamamlandı. ${nextLv} ile devam edebilir veya Klasik moda geçebilirsin.`
      : "Sistem: Bugünün tüm günlük kelimeleri tamamlandı! Klasik, Zor Mod veya Blitz ile devam edebilirsin.",
    shareBtn: "[ SONUCU KOPYALA ]",
    saveStar: "☆ KAYDET",
    savedStar: "★ KAYITLI",
    meaningLabel: "TERİM ANLAMI",
    exampleLabel: "ÖRNEK CÜMLE",
    sentenceBadge: "ÖRNEK",
    radarBadge: "RADAR",
    radarLegend: "● Ünlü  ▪ Ünsüz",
    wonOutcome: "DOĞRU TAHMİN",
    lostOutcome: "HAKKIN BİTTİ",
    dailyDoneOutcome: "GÜNÜN KELİMESİ TAMAM",
    blitzStart: "[ BAŞLAT ]",
    blitzRunning: "[ DEVAM EDİYOR ]",
    blitzSkip: "[ PAS ]",
    blitzSummaryTitle: "BLITZ 90s SONUCU",
    blitzWordsLabel: "TURDA KARŞILAŞILAN KELİMELER",
    blitzReplay: "[ YENİ BLITZ BAŞLAT ]",
    vaultTitle: "KELİME HAZNESİ // 1000",
    closeBtn: "[ KAPAT ]",
    statsTitle: "PROFİL & İSTATİSTİKLER",
    distLabel: "TAHMİN DAĞILIMI",
    masteryLabel: "CEFR HAKİMİYETİ",
    achLabel: "BAŞARIMLAR (10)",
    searchPlaceholder: "Kelime veya anlam ara...",
    flashcardBtn: "[ KART ÇALIŞ ]",
    listBtn: "[ LİSTE GÖRÜNÜMÜ ]",
    fcFlipHint: "Cevabı görmek için tıkla",
    fcPrev: "← ÖNCEKİ",
    fcNext: "SONRAKİ →",
    fcShuffle: "KARIŞTIR",
    vStatuses: { discovered: "KEŞFEDİLEN", starred: "YILDIZLI ★", missed: "KAÇIRILAN", all: "TÜMÜ" },
    allLevels: "TÜMÜ",
    startMsg: "Sistem: 5 harfli hedef kelime kilitlendi. İlk tahminini gönder.",
    hardStartMsg: "Sistem: Zor Mod aktif! Yeşilleri sabit tut, sarıları mutlaka kullan (+%50 Puan).",
    dailyStartMsg: (d) => `Sistem: ${d} Günlük Mücadele yüklendi. Tek şansın var, dikkatli ol.`,
    blitzReadyMsg: "Sistem: Blitz 90s hazır! [ BAŞLAT ] butonuna bas veya yazmaya başla.",
    incompleteMsg: "Sistem: 5 harfi doldurmadan neyi değerlendireyim?",
    duplicateMsg: "Sistem: Aynı kelimeyi tekrar denemek yaratıcı değil, başka bir şey yaz.",
    lowScoreMsg: "Sistem: Puanın bu yetenek için yetersiz. Kendi zekana güvenmelisin.",
    hintUsedMsg: "Sistem: Sözlük kapağı aralandı. 150 puan karşılığında terim ipucu açıldı.",
    revealUsedMsg: "Sistem: Yardım almak zayıflık değildir ama puanından 250 gitti.",
    deadUsedMsg: (c) => `Sistem: ${c} ölü harf klavyeden silindi. 100 puan feda edildi.`,
    sentenceUsedMsg: "Sistem: Maskeli örnek cümle açıldı (-200P). Bağlamdan yakala!",
    radarUsedMsg: "Sistem: Harf radarı devrede (-120P). Ünlü/ünsüz dağılımı yukarıda.",
    noDeadMsg: "Sistem: Elenecek ölü harf kalmadı, zaten hepsini temizlemişsin.",
    noRevealMsg: "Sistem: Açılacak yeni harf kalmadı, hepsini zaten bulmuşsun.",
    hardGreenErr: (pos, ch) => `Sistem: Zor Mod ihlali! ${pos + 1}. kutucukta '${ch}' olmak zorunda.`,
    hardYellowErr: (ch) => `Sistem: Zor Mod ihlali! Bulduğun '${ch}' harfini tahmininde kullanmalısın.`,
    winFirst: "Sistem: İlk denemede bildin! Sistem loglarını mı okudun?",
    winLast: "Sistem: Son nefeste kurtardın. Nabzın normale dönebilir.",
    winNoJoker: "Sistem: Sıfır joker, saf zeka. Saygı duyulacak bir çözüm.",
    winC2: "Sistem: C2 kelimesini devirdin! Akademik kurul seni ayakta alkışlıyor.",
    winNormal: (t) => `Sistem: ${t}. denemede çözdün. Temiz ve kontrollü bir iş.`,
    lossMsg: (w) => `Sistem: 5 hak da tükendi. Cevap '${w}' idi, bir dahaki sefere.`,
    firstZero: "Sistem: Tam isabetsizlik, en azından 5 harfi elemiş oldun.",
    fourthLeft: "Sistem: Tek şansın kaldı, terlemeye başladın mı?",
    allYellow: "Sistem: Hepsi sarı mı? Doğru harfler, tamamen yanlış adresler.",
    almostThere: "Sistem: Neredeyse avucunun içinde. Son dokunuş kaldı.",
    strongStart: "Sistem: İlk atışta iyi iz yakaladın, devamını getir.",
    zeroHitLater: "Sistem: Sıfır isabet. En azından yanlış ihtimalleri azaltıyorsun.",
    normalStep: "Sistem: İlerleme kaydedildi, tahtadaki renklere odaklan.",
    blitzSolved: (w, combo) => `Sistem: '${w}' çözüldü! +15s eklendi (Combo x${combo.toFixed(1)})`,
    blitzMissed: (w) => `Sistem: '${w}' kaçtı! -10s ceza, combo sıfırlandı.`,
    copiedToast: "Sonuç panoya kopyalandı!",
    achToast: (name) => `BAŞARIM AÇILDI: ${name}`,
    countShowing: (n) => `${n} kelime gösteriliyor`,
    emptyVault: "Bu filtrede henüz kelime yok. Oyun oynadıkça haznen dolacak!",
    metricsLabels: { games: "OYUN", winPct: "BAŞARI %", streak: "SERİ", bestStreak: "EN İYİ SERİ", bestBlitz: "BLITZ REKOR", solved: "ÇÖZÜLEN" }
  },
  EN: {
    scoreLabel: "SCORE",
    streakLabel: "STREAK",
    vaultLabel: "VAULT",
    vaultBtn: "[ VAULT ]",
    statsBtn: "[ STATS ]",
    themePrefix: "THEME",
    soundOn: "[ SFX: ON ]",
    soundOff: "[ SFX: OFF ]",
    modes: { classic: "CLASSIC", daily: "DAILY", hard: "HARD", blitz: "BLITZ 90s" },
    hintBtn: `HINT (-${COST_HINT}P)`,
    revealBtn: `LETTER (-${COST_REVEAL}P)`,
    deadBtn: `DEAD (-${COST_DEAD}P)`,
    sentenceBtn: `EXAMPLE (-${COST_SENTENCE}P)`,
    radarBtn: `RADAR (-${COST_RADAR}P)`,
    hintTitle: `Term Hint (-${COST_HINT}P)`,
    revealTitle: `Reveal Letter (-${COST_REVEAL}P)`,
    deadTitle: `Eliminate Dead Letters (-${COST_DEAD}P)`,
    sentenceTitle: `Masked Example (-${COST_SENTENCE}P)`,
    radarTitle: `Letter Radar (-${COST_RADAR}P)`,
    newWordBtn: "[ NEW WORD ]",
    nextDailyBtn: (lv) => `[ NEXT DAILY (${lv}) ]`,
    switchClassicBtn: "[ SWITCH TO CLASSIC ]",
    dailyDoneStatus: (lv, nextLv) => nextLv
      ? `System: Today's ${lv} daily is complete. Continue with ${nextLv} or switch to Classic mode.`
      : "System: All daily words for today are complete! Switch to Classic, Hard, or Blitz to keep playing.",
    shareBtn: "[ COPY RESULT ]",
    saveStar: "☆ SAVE",
    savedStar: "★ SAVED",
    meaningLabel: "TERM DEFINITION",
    exampleLabel: "EXAMPLE SENTENCE",
    sentenceBadge: "EXAMPLE",
    radarBadge: "RADAR",
    radarLegend: "● Vowel  ▪ Consonant",
    wonOutcome: "SOLVED",
    lostOutcome: "OUT OF ATTEMPTS",
    dailyDoneOutcome: "DAILY COMPLETED",
    blitzStart: "[ START ]",
    blitzRunning: "[ LIVE ]",
    blitzSkip: "[ SKIP ]",
    blitzSummaryTitle: "BLITZ 90s SUMMARY",
    blitzWordsLabel: "WORDS ENCOUNTERED",
    blitzReplay: "[ PLAY BLITZ AGAIN ]",
    vaultTitle: "WORD VAULT // 1000",
    closeBtn: "[ CLOSE ]",
    statsTitle: "PROFILE & STATISTICS",
    distLabel: "GUESS DISTRIBUTION",
    masteryLabel: "CEFR MASTERY",
    achLabel: "ACHIEVEMENTS (10)",
    searchPlaceholder: "Search word or meaning...",
    flashcardBtn: "[ FLASHCARDS ]",
    listBtn: "[ LIST VIEW ]",
    fcFlipHint: "Click card to reveal meaning",
    fcPrev: "← PREV",
    fcNext: "NEXT →",
    fcShuffle: "SHUFFLE",
    vStatuses: { discovered: "DISCOVERED", starred: "STARRED ★", missed: "MISSED", all: "ALL" },
    allLevels: "ALL",
    startMsg: "System: 5-letter target locked. Make your opening guess.",
    hardStartMsg: "System: Hard Mode engaged! Lock greens, reuse yellows (+50% Score).",
    dailyStartMsg: (d) => `System: Daily Challenge (${d}) ready. Make every line count.`,
    blitzReadyMsg: "System: Blitz 90s ready! Press [ START ] or type to start the clock.",
    incompleteMsg: "System: Five letters required. Half a word won't do.",
    duplicateMsg: "System: Repeating the exact same word won't change the outcome.",
    lowScoreMsg: "System: Not enough points for that lifeline. Rely on raw intellect.",
    hintUsedMsg: "System: Definition unlocked for 150 points. Use it wisely.",
    revealUsedMsg: "System: Taking help isn't weakness, though it did cost 250 points.",
    deadUsedMsg: (c) => `System: Eliminated ${c} dead letters for 100 points.`,
    sentenceUsedMsg: "System: Masked example sentence unlocked (-200P). Read the context!",
    radarUsedMsg: "System: Letter radar active (-120P). Vowel/consonant pattern shown above.",
    noDeadMsg: "System: No dead letters left to eliminate.",
    noRevealMsg: "System: Every letter position is already solved.",
    hardGreenErr: (pos, ch) => `System: Hard Mode violation! Slot ${pos + 1} must be '${ch}'.`,
    hardYellowErr: (ch) => `System: Hard Mode violation! You must reuse '${ch}'.`,
    winFirst: "System: Solved on attempt one. Are you reading memory addresses?",
    winLast: "System: Saved on the very last line. You can exhale now.",
    winNoJoker: "System: Zero jokers used. Pure, unfiltered precision.",
    winC2: "System: C2 word conquered! The editorial board is impressed.",
    winNormal: (t) => `System: Solved in ${t} attempts. Sharp and efficient.`,
    lossMsg: (w) => `System: All 5 attempts exhausted. The word was '${w}'.`,
    firstZero: "System: Total miss, though at least you eliminated 5 letters.",
    fourthLeft: "System: Only one shot left. Palms getting sweaty yet?",
    allYellow: "System: All yellow? Right letters, completely wrong coordinates.",
    almostThere: "System: Almost in your grasp. Just finish the pattern.",
    strongStart: "System: Solid opening signal. Keep pressing the advantage.",
    zeroHitLater: "System: Zero hits on that line. Narrowing down the search space.",
    normalStep: "System: Signal updated. Read the grid carefully.",
    blitzSolved: (w, combo) => `System: '${w}' solved! +15s bonus (Combo x${combo.toFixed(1)})`,
    blitzMissed: (w) => `System: Missed '${w}'! -10s penalty, combo reset.`,
    copiedToast: "Result copied to clipboard!",
    achToast: (name) => `ACHIEVEMENT UNLOCKED: ${name}`,
    countShowing: (n) => `Showing ${n} words`,
    emptyVault: "No words match this filter yet. Play rounds to fill your vault!",
    metricsLabels: { games: "GAMES", winPct: "WIN %", streak: "STREAK", bestStreak: "BEST STREAK", bestBlitz: "BLITZ BEST", solved: "SOLVED" }
  }
};

// =========================================================================
// 2. PURE CORE FUNCTIONS (TESTABLE IN JSC / NODE)
// =========================================================================
function normalizeUpper(str, lang) {
  const nfc = String(str).normalize("NFC");
  return lang === "TR" ? nfc.toLocaleUpperCase("tr-TR") : nfc.toUpperCase();
}

function evaluateGuess(guess, target) {
  const result = new Array(WORD_LEN).fill("absent");
  const freq = Object.create(null);

  for (let i = 0; i < WORD_LEN; i++) {
    if (guess[i] === target[i]) {
      result[i] = "correct";
    } else {
      const ch = target[i];
      freq[ch] = (freq[ch] || 0) + 1;
    }
  }

  for (let i = 0; i < WORD_LEN; i++) {
    if (result[i] === "correct") continue;
    const ch = guess[i];
    if (freq[ch] > 0) {
      result[i] = "present";
      freq[ch] -= 1;
    }
  }
  return result;
}

function validateHardMode(guess, priorGuesses) {
  if (!priorGuesses || priorGuesses.length === 0) return { ok: true };

  // Check green constraints from all prior guesses
  for (const g of priorGuesses) {
    for (let i = 0; i < WORD_LEN; i++) {
      if (g.evals[i] === "correct" && guess[i] !== g.word[i]) {
        return { ok: false, type: "green", pos: i, ch: g.word[i] };
      }
    }
  }

  // Check minimum required letter counts (green + yellow) from prior guesses
  const minCounts = Object.create(null);
  for (const g of priorGuesses) {
    const rowCounts = Object.create(null);
    for (let i = 0; i < WORD_LEN; i++) {
      if (g.evals[i] === "correct" || g.evals[i] === "present") {
        const ch = g.word[i];
        rowCounts[ch] = (rowCounts[ch] || 0) + 1;
      }
    }
    for (const ch of Object.keys(rowCounts)) {
      if (!minCounts[ch] || rowCounts[ch] > minCounts[ch]) {
        minCounts[ch] = rowCounts[ch];
      }
    }
  }

  const guessCounts = Object.create(null);
  for (let i = 0; i < WORD_LEN; i++) {
    const ch = guess[i];
    guessCounts[ch] = (guessCounts[ch] || 0) + 1;
  }

  for (const ch of Object.keys(minCounts)) {
    if ((guessCounts[ch] || 0) < minCounts[ch]) {
      return { ok: false, type: "yellow", ch };
    }
  }

  return { ok: true };
}

function getRadarPattern(word, lang) {
  const vowelSet = VOWELS[lang] || VOWELS.EN;
  const marks = [];
  for (let i = 0; i < word.length; i++) {
    marks.push(vowelSet.has(word[i]) ? "●" : "▪");
  }
  return marks.join(" ");
}

function maskSentenceWord(sentence, targetWord, lang) {
  const upperTarget = normalizeUpper(targetWord, lang);
  const tokens = sentence.split(/(\s+)/);
  const stem4 = upperTarget.slice(0, 4);
  return tokens.map((tok) => {
    if (/^\s+$/.test(tok)) return tok;
    const upperTok = normalizeUpper(tok, lang);
    const lettersOnly = upperTok.replace(/[^A-ZÇĞİÖŞÜ]/g, "");
    if (!lettersOnly) return tok;
    if (lettersOnly === upperTarget || (lettersOnly.startsWith(upperTarget) && lettersOnly.length <= upperTarget.length + 5)) {
      return tok.replace(/[A-Za-zÇçĞğİıÖöŞşÜü]+/, "_____");
    }
    // Handle Turkish soft-consonant mutation (kitap->kitabı, çiçek->çiçeği, kağıt->kağıdı, sokak->sokağı)
    if (lang === "TR" && lettersOnly.length >= 5 && lettersOnly.startsWith(stem4)) {
      return tok.replace(/[A-Za-zÇçĞğİıÖöŞşÜü]+/, "_____");
    }
    return tok;
  }).join("");
}

function getDailyIndex(dateStr, lang, level, poolLength) {
  const seed = `${dateStr}|${lang}|${level}`;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % poolLength;
}

function getRankInfo(xp) {
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].xp) idx = i;
  }
  const current = RANKS[idx];
  const next = RANKS[idx + 1] || null;
  const pct = next ? Math.min(100, Math.round(((xp - current.xp) / (next.xp - current.xp)) * 100)) : 100;
  return { current, next, pct };
}

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

// =========================================================================
// 3. STATE & DATABASE ASSEMBLY
// =========================================================================
const WORDS_DB = {
  TR: (typeof window !== "undefined" && window.WORDS_TR) ? window.WORDS_TR : {},
  EN: (typeof window !== "undefined" && window.WORDS_EN) ? window.WORDS_EN : {}
};

function createDefaultProfile() {
  return {
    xp: 0,
    gamesPlayed: 0,
    gamesWon: 0,
    streak: 0,
    bestStreak: 0,
    bestBlitzScore: 0,
    soundEnabled: true,
    theme: "noir",
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, X: 0 },
    discovered: {}, // "TR:KİTAP": "won" | "missed"
    starred: {},    // "TR:KİTAP": true
    achievements: {},
    dailyHistory: {} // "YYYY-MM-DD|TR|A1": { won, guesses, score, word }
  };
}

const state = {
  lang: "TR",
  level: "A1",
  mode: "classic", // classic | daily | hard | blitz
  score: CLASSIC_SCORE,
  profile: createDefaultProfile(),
  targetObj: null,
  targetWord: "",
  currentRow: 0,
  guesses: [],
  currentSlots: [null, null, null, null, null],
  lockedSlots: [null, null, null, null, null],
  solvedIndices: new Set(),
  keyStates: Object.create(null),
  termHintUsed: false,
  sentenceUsed: false,
  radarUsed: false,
  jokersUsedCount: 0,
  isAnimating: false,
  gameOver: false,
  won: false,
  lastEarnedXp: 0,
  modalOpenedAt: 0,
  endModalTimerId: null,
  queues: Object.create(null),
  // Blitz state
  blitzRunning: false,
  blitzTimeLeft: BLITZ_START_SEC,
  blitzTimerId: null,
  blitzCombo: 1.0,
  blitzMaxCombo: 1.0,
  blitzRunScore: 0,
  blitzSolvedCount: 0,
  blitzWords: [],
  // Vault & Flashcards
  vaultLang: "TR",
  vaultLevel: "ALL",
  vaultStatus: "discovered",
  vaultSearch: "",
  flashcardMode: false,
  fcList: [],
  fcIndex: 0,
  fcFlipped: false
};

// =========================================================================
// 4. DOM REFERENCES & AUDIO ENGINE
// =========================================================================
const el = {
  toastContainer: document.getElementById("toast-container"),
  rankBadge: document.getElementById("rank-badge"),
  btnOpenVault: document.getElementById("btn-open-vault"),
  btnOpenStats: document.getElementById("btn-open-stats"),
  btnTheme: document.getElementById("btn-theme"),
  btnSound: document.getElementById("btn-sound"),
  scoreLabel: document.getElementById("score-label"),
  scoreVal: document.getElementById("score-val"),
  streakLabel: document.getElementById("streak-label"),
  streakVal: document.getElementById("streak-val"),
  vaultLabel: document.getElementById("vault-label"),
  vaultProgress: document.getElementById("vault-progress"),
  modeGroup: document.getElementById("mode-group"),
  langGroup: document.getElementById("lang-group"),
  levelGroup: document.getElementById("level-group"),
  blitzBar: document.getElementById("blitz-bar"),
  blitzTimer: document.getElementById("blitz-timer"),
  blitzMeta: document.getElementById("blitz-meta"),
  blitzFill: document.getElementById("blitz-fill"),
  btnBlitzAction: document.getElementById("btn-blitz-action"),
  btnBlitzSkip: document.getElementById("btn-blitz-skip"),
  statusBar: document.getElementById("status-bar"),
  clueStrip: document.getElementById("clue-strip"),
  clueTerm: document.getElementById("clue-term"),
  hintType: document.getElementById("hint-type"),
  hintMeaning: document.getElementById("hint-meaning"),
  clueSentence: document.getElementById("clue-sentence"),
  sentenceBadge: document.getElementById("sentence-badge"),
  hintSentence: document.getElementById("hint-sentence"),
  clueRadar: document.getElementById("clue-radar"),
  radarBadge: document.getElementById("radar-badge"),
  hintRadar: document.getElementById("hint-radar"),
  radarLegend: document.getElementById("radar-legend"),
  grid: document.getElementById("grid"),
  btnHint: document.getElementById("btn-hint"),
  btnReveal: document.getElementById("btn-reveal"),
  btnDead: document.getElementById("btn-dead"),
  btnSentence: document.getElementById("btn-sentence"),
  btnRadar: document.getElementById("btn-radar"),
  keyboard: document.getElementById("keyboard"),
  // Word Card Modal
  modalBackdrop: document.getElementById("modal-backdrop"),
  modalOutcome: document.getElementById("modal-outcome"),
  modalMeta: document.getElementById("modal-meta"),
  modalWordRow: document.getElementById("modal-word-row"),
  modalLevel: document.getElementById("modal-level"),
  modalType: document.getElementById("modal-type"),
  modalXp: document.getElementById("modal-xp"),
  modalMeaningLabel: document.getElementById("modal-meaning-label"),
  modalMeaning: document.getElementById("modal-meaning"),
  modalExampleLabel: document.getElementById("modal-example-label"),
  modalExample: document.getElementById("modal-example"),
  btnModalStar: document.getElementById("btn-modal-star"),
  btnShare: document.getElementById("btn-share"),
  btnNewWord: document.getElementById("btn-new-word"),
  btnCloseModal: document.getElementById("btn-close-modal"),
  // Vault Modal
  vaultBackdrop: document.getElementById("vault-backdrop"),
  vaultTitle: document.getElementById("vault-title"),
  btnCloseVault: document.getElementById("btn-close-vault"),
  vaultLangGroup: document.getElementById("vault-lang-group"),
  vaultStatusGroup: document.getElementById("vault-status-group"),
  vaultLevelGroup: document.getElementById("vault-level-group"),
  btnFlashcardToggle: document.getElementById("btn-flashcard-toggle"),
  vaultSearch: document.getElementById("vault-search"),
  vaultCountLine: document.getElementById("vault-count-line"),
  vaultList: document.getElementById("vault-list"),
  flashcardPane: document.getElementById("flashcard-pane"),
  flashcard: document.getElementById("flashcard"),
  fcFront: document.getElementById("fc-front"),
  fcBack: document.getElementById("fc-back"),
  fcLevel: document.getElementById("fc-level"),
  fcWord: document.getElementById("fc-word"),
  fcFlipHint: document.getElementById("fc-flip-hint"),
  fcBackLevel: document.getElementById("fc-back-level"),
  fcBackType: document.getElementById("fc-back-type"),
  fcMeaning: document.getElementById("fc-meaning"),
  fcExample: document.getElementById("fc-example"),
  fcPrev: document.getElementById("fc-prev"),
  fcShuffle: document.getElementById("fc-shuffle"),
  fcStar: document.getElementById("fc-star"),
  fcNext: document.getElementById("fc-next"),
  fcCounter: document.getElementById("fc-counter"),
  // Stats Modal
  statsBackdrop: document.getElementById("stats-backdrop"),
  statsTitle: document.getElementById("stats-title"),
  btnCloseStats: document.getElementById("btn-close-stats"),
  statsRank: document.getElementById("stats-rank"),
  statsXpText: document.getElementById("stats-xp-text"),
  statsXpFill: document.getElementById("stats-xp-fill"),
  metricsGrid: document.getElementById("metrics-grid"),
  distLabel: document.getElementById("dist-label"),
  distChart: document.getElementById("dist-chart"),
  masteryLabel: document.getElementById("mastery-label"),
  masteryGrid: document.getElementById("mastery-grid"),
  achLabel: document.getElementById("ach-label"),
  achievementsGrid: document.getElementById("achievements-grid"),
  // Blitz Summary Modal
  blitzBackdrop: document.getElementById("blitz-backdrop"),
  blitzSummaryTitle: document.getElementById("blitz-summary-title"),
  btnCloseBlitz: document.getElementById("btn-close-blitz"),
  blitzSummaryMetrics: document.getElementById("blitz-summary-metrics"),
  blitzWordsLabel: document.getElementById("blitz-words-label"),
  blitzSummaryList: document.getElementById("blitz-summary-list"),
  btnBlitzReplay: document.getElementById("btn-blitz-replay")
};

let audioCtx = null;
function playSound(kind) {
  if (!state.profile.soundEnabled) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    const beep = (freq, dur, type = "sine", gainVal = 0.06, delay = 0) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(gainVal, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur);
    };

    if (kind === "tap") beep(420, 0.04, "triangle", 0.04);
    else if (kind === "bad") beep(140, 0.14, "sawtooth", 0.05);
    else if (kind === "flip_absent") beep(220, 0.06, "sine", 0.04);
    else if (kind === "flip_present") beep(440, 0.07, "sine", 0.05);
    else if (kind === "flip_correct") beep(660, 0.08, "triangle", 0.06);
    else if (kind === "joker") { beep(520, 0.07, "triangle", 0.05); beep(780, 0.09, "triangle", 0.05, 0.06); }
    else if (kind === "win") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => beep(f, 0.14, "triangle", 0.06, i * 0.07));
    } else if (kind === "ach") {
      [587.33, 880, 1174.66].forEach((f, i) => beep(f, 0.18, "sine", 0.06, i * 0.08));
    } else if (kind === "tick") beep(880, 0.03, "square", 0.025);
  } catch (_) {}
}

// =========================================================================
// 5. PERSISTENCE, POOL HELPERS & ACHIEVEMENTS
// =========================================================================
function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state.profile = Object.assign(createDefaultProfile(), parsed);
    if (!state.profile.distribution) state.profile.distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, X: 0 };
    if (!state.profile.discovered) state.profile.discovered = {};
    if (!state.profile.starred) state.profile.starred = {};
    if (!state.profile.achievements) state.profile.achievements = {};
    if (!state.profile.dailyHistory) state.profile.dailyHistory = {};
    if (!THEMES.includes(state.profile.theme)) state.profile.theme = "noir";
  } catch (_) {
    state.profile = createDefaultProfile();
  }
}

function applyTheme() {
  const theme = THEMES.includes(state.profile.theme) ? state.profile.theme : "noir";
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = theme;
  }
}

function saveProfile() {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(state.profile));
  } catch (_) {}
}

function getPool(lang, level) {
  const db = WORDS_DB[lang] || {};
  if (level === "MIX") {
    return LEVELS.reduce((acc, lv) => acc.concat(db[lv] || []), []);
  }
  return db[level] || [];
}

function getAllWordsFlat(lang) {
  return getPool(lang, "MIX");
}

function wordKey(lang, kelime) {
  return `${lang}:${kelime}`;
}

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getDailyKey(lang, level) {
  return `${todayStr()}|${lang}|${level}`;
}

function findNextUnplayedDailyLevel(lang, currentLevel) {
  const startIdx = Math.max(0, DAILY_LEVEL_ORDER.indexOf(currentLevel));
  for (let offset = 1; offset < DAILY_LEVEL_ORDER.length; offset++) {
    const lv = DAILY_LEVEL_ORDER[(startIdx + offset) % DAILY_LEVEL_ORDER.length];
    if (!state.profile.dailyHistory[getDailyKey(lang, lv)]) {
      return lv;
    }
  }
  return null;
}

function getModalPrimaryActionConfig() {
  const t = UI_TEXT[state.lang];
  if (state.mode === "daily") {
    const nextLv = findNextUnplayedDailyLevel(state.lang, state.level);
    if (nextLv) {
      return { type: "next-daily", level: nextLv, label: t.nextDailyBtn(nextLv) };
    }
    return { type: "switch-classic", label: t.switchClassicBtn };
  }
  return { type: "new-word", label: t.newWordBtn };
}

function handleModalPrimaryAction() {
  const action = getModalPrimaryActionConfig();
  if (action.type === "next-daily") {
    state.level = action.level;
    startNewRound(false);
  } else if (action.type === "switch-classic") {
    state.mode = "classic";
    startNewRound(false);
  } else {
    startNewRound(false);
  }
}

function clearEndModalTimer() {
  if (state.endModalTimerId) {
    clearTimeout(state.endModalTimerId);
    state.endModalTimerId = null;
  }
}

function drawNextWord(lang, level) {
  const pool = getPool(lang, level);
  if (state.mode === "daily") {
    const idx = getDailyIndex(todayStr(), lang, level, pool.length);
    return pool[idx];
  }
  const key = `${lang}_${level}`;
  if (!state.queues[key] || state.queues[key].length === 0) {
    state.queues[key] = shuffleArray(pool);
  }
  return state.queues[key].pop();
}

function showToast(msg, kind = "default") {
  if (kind !== "default") {
    el.toastContainer.querySelectorAll(`.toast[data-kind="${kind}"]`).forEach((old) => old.remove());
  }
  const div = document.createElement("div");
  div.className = "toast";
  div.dataset.kind = kind;
  div.textContent = msg;
  el.toastContainer.appendChild(div);
  setTimeout(() => {
    div.classList.add("toast-out");
    setTimeout(() => div.remove(), 230);
  }, 2400);
}

function unlockAchievement(id) {
  if (state.profile.achievements[id]) return;
  state.profile.achievements[id] = true;
  const def = ACHIEVEMENTS_DEF.find((a) => a.id === id);
  if (def) {
    playSound("ach");
    showToast(UI_TEXT[state.lang].achToast(def[state.lang][0]));
  }
}

function checkAchievements(won, attemptCount) {
  const p = state.profile;
  if (won) {
    unlockAchievement("FIRST_WIN");
    if (attemptCount === 1) unlockAchievement("SNIPER_1");
    if (attemptCount === MAX_ATTEMPTS) unlockAchievement("LAST_BREATH");
    if (state.jokersUsedCount === 0) unlockAchievement("NO_JOKER");
    if (p.streak >= 5) unlockAchievement("STREAK_5");
    if (state.mode === "hard") unlockAchievement("HARD_WIN");
    if (state.targetObj && state.targetObj.seviye === "C2") unlockAchievement("C2_SCHOLAR");

    const keys = Object.keys(p.discovered);
    const hasTR = keys.some((k) => k.startsWith("TR:") && p.discovered[k] === "won");
    const hasEN = keys.some((k) => k.startsWith("EN:") && p.discovered[k] === "won");
    if (hasTR && hasEN) unlockAchievement("BILINGUAL");
  }
  if (Object.keys(p.discovered).length >= 25) unlockAchievement("COLLECTOR_25");
  if (state.mode === "blitz" && state.blitzSolvedCount >= 5) unlockAchievement("BLITZ_5");
}

// =========================================================================
// 6. UI RENDERING
// =========================================================================
function setStatus(message) {
  el.statusBar.textContent = message;
  if (el.statusBar.animate) {
    el.statusBar.animate(
      [
        { opacity: 0.45, transform: "translateY(-2px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      { duration: 240, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
    );
  }
}

function buildGridDOM(animate = true) {
  el.grid.innerHTML = "";
  for (let r = 0; r < MAX_ATTEMPTS; r++) {
    const rowDiv = document.createElement("div");
    rowDiv.className = "row";
    rowDiv.dataset.row = String(r);
    for (let c = 0; c < WORD_LEN; c++) {
      const tile = document.createElement("div");
      tile.className = animate ? "tile tile-enter" : "tile";
      if (animate) {
        tile.style.setProperty("--enter-delay", `${(r * 22) + (c * 18)}ms`);
      }
      tile.dataset.row = String(r);
      tile.dataset.col = String(c);
      rowDiv.appendChild(tile);
    }
    el.grid.appendChild(rowDiv);
  }
}

function buildKeyboardDOM(animate = false) {
  el.keyboard.innerHTML = "";
  const layout = KEYBOARD_LAYOUTS[state.lang];
  layout.forEach((rowKeys, rowIdx) => {
    const rowDiv = document.createElement("div");
    rowDiv.className = animate ? "kb-row kb-enter" : "kb-row";
    if (animate) rowDiv.style.setProperty("--kb-delay", `${rowIdx * 40}ms`);
    rowKeys.forEach((keyId) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "kb-key";
      btn.dataset.key = keyId;
      if (keyId === "ENTER" || keyId === "BACK") {
        btn.classList.add("wide");
        if (keyId === "BACK") btn.classList.add("back-key");
        btn.textContent = keyId === "ENTER" ? "ENTER" : "⌫";
      } else {
        btn.textContent = keyId;
      }
      btn.addEventListener("click", (e) => {
        e.currentTarget.blur();
        handleInputKey(keyId);
      });
      rowDiv.appendChild(btn);
    });
    el.keyboard.appendChild(rowDiv);
  });
  syncKeyboardColors();
}

const keyPulseTimers = Object.create(null);
function pulseVirtualKey(keyId) {
  const btn = el.keyboard.querySelector(`.kb-key[data-key="${keyId}"]`);
  if (!btn) return;
  if (keyPulseTimers[keyId]) clearTimeout(keyPulseTimers[keyId]);
  btn.classList.add("key-pressed");
  keyPulseTimers[keyId] = setTimeout(() => {
    btn.classList.remove("key-pressed");
    delete keyPulseTimers[keyId];
  }, 105);
}

let displayedScore = CLASSIC_SCORE;
let scoreTweenRaf = null;
function animateScoreTo(targetVal) {
  if (scoreTweenRaf) cancelAnimationFrame(scoreTweenRaf);
  const startVal = displayedScore;
  if (startVal === targetVal) {
    el.scoreVal.textContent = String(targetVal);
    return;
  }
  const startTime = performance.now();
  const duration = 260;
  const step = (now) => {
    const p = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    displayedScore = Math.round(startVal + (targetVal - startVal) * eased);
    el.scoreVal.textContent = String(displayedScore);
    if (p < 1) {
      scoreTweenRaf = requestAnimationFrame(step);
    } else {
      displayedScore = targetVal;
      scoreTweenRaf = null;
    }
  };
  scoreTweenRaf = requestAnimationFrame(step);
}

function spawnDelta(anchorEl, text, tone = "penalty") {
  if (!anchorEl) return;
  const tag = document.createElement("span");
  tag.className = `delta-pop ${tone}`;
  tag.textContent = text;
  anchorEl.appendChild(tag);
  setTimeout(() => tag.remove(), 860);
}

function syncKeyboardColors() {
  el.keyboard.querySelectorAll(".kb-key").forEach((btn) => {
    const k = btn.dataset.key;
    if (k === "ENTER" || k === "BACK") return;
    btn.classList.remove("correct", "present", "absent");
    const st = state.keyStates[k];
    if (st) btn.classList.add(st);
  });
}

function upgradeKeyState(letter, newState) {
  const current = state.keyStates[letter] || "unused";
  if (STATUS_RANK[newState] > STATUS_RANK[current]) {
    state.keyStates[letter] = newState;
  }
}

function renderActiveRow(justTypedCol = -1, justLockedCol = -1) {
  if (state.gameOver || state.currentRow >= MAX_ATTEMPTS) return;
  const rowEl = el.grid.children[state.currentRow];
  if (!rowEl) return;
  const cursorCol = state.currentSlots.findIndex((ch) => ch === null);

  for (let c = 0; c < WORD_LEN; c++) {
    const tile = rowEl.children[c];
    tile.className = "tile";
    tile.textContent = "";

    const ch = state.currentSlots[c];
    if (state.lockedSlots[c] !== null) {
      tile.textContent = state.lockedSlots[c];
      tile.classList.add("locked-hint");
      if (c === justLockedCol) tile.classList.add("just-locked");
    } else if (ch !== null) {
      tile.textContent = ch;
      tile.classList.add("filled");
      if (c === justTypedCol) tile.classList.add("just-typed");
    } else if (c === cursorCol) {
      tile.classList.add("active-cursor");
    }
  }
}

function renderGrid() {
  for (let r = 0; r < state.guesses.length && r < MAX_ATTEMPTS; r++) {
    const rowEl = el.grid.children[r];
    const entry = state.guesses[r];
    for (let c = 0; c < WORD_LEN; c++) {
      const tile = rowEl.children[c];
      tile.className = "tile " + entry.evals[c];
      tile.textContent = entry.word[c];
    }
  }
  renderActiveRow();
}

function getAvailableDeadLetters() {
  const alphabet = Array.from(ALPHABETS[state.lang]);
  return alphabet.filter((ch) => !state.targetWord.includes(ch) && state.keyStates[ch] !== "absent");
}

function renderClues() {
  const t = UI_TEXT[state.lang];
  const anyVisible = state.termHintUsed || state.sentenceUsed || state.radarUsed;
  el.clueStrip.classList.toggle("visible", anyVisible);

  if (state.termHintUsed && state.targetObj) {
    el.hintType.textContent = normalizeUpper(state.targetObj.tur, state.lang);
    el.hintMeaning.textContent = state.targetObj.terim_anlami;
    el.clueTerm.classList.add("visible");
  } else {
    el.clueTerm.classList.remove("visible");
  }

  if (state.sentenceUsed && state.targetObj) {
    el.sentenceBadge.textContent = t.sentenceBadge;
    el.hintSentence.textContent = maskSentenceWord(state.targetObj.ornek_cumle, state.targetWord, state.lang);
    el.clueSentence.classList.add("visible");
  } else {
    el.clueSentence.classList.remove("visible");
  }

  if (state.radarUsed && state.targetWord) {
    el.radarBadge.textContent = t.radarBadge;
    el.hintRadar.textContent = getRadarPattern(state.targetWord, state.lang);
    el.radarLegend.textContent = t.radarLegend;
    el.clueRadar.classList.add("visible");
  } else {
    el.clueRadar.classList.remove("visible");
  }
}

function renderBlitzBar() {
  const t = UI_TEXT[state.lang];
  const isBlitz = state.mode === "blitz";
  el.blitzBar.classList.toggle("visible", isBlitz);
  if (!isBlitz) return;

  el.blitzTimer.textContent = `${state.blitzTimeLeft.toFixed(1)}s`;
  el.blitzTimer.classList.toggle("urgent", state.blitzTimeLeft <= 10 && state.blitzRunning);
  el.blitzMeta.textContent = `COMBO x${state.blitzCombo.toFixed(1)} • ${state.blitzSolvedCount} ${state.lang === "TR" ? "KELİME" : "WORDS"} • ${state.blitzRunScore}P`;
  el.blitzFill.style.width = `${Math.max(0, Math.min(100, (state.blitzTimeLeft / BLITZ_MAX_SEC) * 100))}%`;
  el.btnBlitzAction.textContent = state.blitzRunning ? t.blitzRunning : t.blitzStart;
  el.btnBlitzAction.disabled = state.blitzRunning;
  el.btnBlitzSkip.textContent = t.blitzSkip;
  el.btnBlitzSkip.disabled = !state.blitzRunning || state.isAnimating;
}

function renderStatsAndLabels() {
  const t = UI_TEXT[state.lang];
  document.documentElement.lang = state.lang.toLowerCase();

  const rankInfo = getRankInfo(state.profile.xp);
  el.rankBadge.textContent = rankInfo.current[state.lang];

  el.btnOpenVault.textContent = t.vaultBtn;
  el.btnOpenStats.textContent = t.statsBtn;
  el.btnTheme.textContent = `[ ${t.themePrefix}: ${state.profile.theme.toUpperCase()} ]`;
  el.btnSound.textContent = state.profile.soundEnabled ? t.soundOn : t.soundOff;

  el.scoreLabel.textContent = t.scoreLabel;
  el.streakLabel.textContent = t.streakLabel;
  el.vaultLabel.textContent = t.vaultLabel;
  const shownScore = state.mode === "blitz" ? state.blitzRunScore : state.score;
  animateScoreTo(shownScore);
  el.streakVal.textContent = String(state.profile.streak);

  const pool = getPool(state.lang, state.level);
  const solvedInPool = pool.filter((w) => state.profile.discovered[wordKey(state.lang, w.kelime)] === "won").length;
  el.vaultProgress.textContent = `${solvedInPool}/${pool.length}`;

  el.modeGroup.querySelectorAll(".seg-btn").forEach((b) => {
    b.textContent = t.modes[b.dataset.mode];
    b.classList.toggle("active", b.dataset.mode === state.mode);
  });
  el.langGroup.querySelectorAll(".seg-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.lang === state.lang);
  });
  el.levelGroup.querySelectorAll(".seg-btn").forEach((b) => {
    const lv = b.dataset.level;
    b.classList.toggle("active", lv === state.level);
    const dailyRec = state.mode === "daily" ? state.profile.dailyHistory[getDailyKey(state.lang, lv)] : null;
    b.classList.toggle("daily-won", !!(dailyRec && dailyRec.won));
    b.classList.toggle("daily-lost", !!(dailyRec && !dailyRec.won));
  });

  el.btnHint.textContent = t.hintBtn;
  el.btnHint.title = t.hintTitle;
  el.btnReveal.textContent = t.revealBtn;
  el.btnReveal.title = t.revealTitle;
  el.btnDead.textContent = t.deadBtn;
  el.btnDead.title = t.deadTitle;
  el.btnSentence.textContent = t.sentenceBtn;
  el.btnSentence.title = t.sentenceTitle;
  el.btnRadar.textContent = t.radarBtn;
  el.btnRadar.title = t.radarTitle;
  el.btnNewWord.textContent = getModalPrimaryActionConfig().label;
  el.btnCloseModal.title = t.closeBtn;
  el.btnCloseModal.setAttribute("aria-label", t.closeBtn);
  el.btnShare.textContent = t.shareBtn;
  el.modalMeaningLabel.textContent = t.meaningLabel;
  el.modalExampleLabel.textContent = t.exampleLabel;

  renderClues();
  renderBlitzBar();

  el.btnHint.disabled = state.gameOver || state.termHintUsed || state.score < COST_HINT;
  el.btnReveal.disabled = state.gameOver || state.solvedIndices.size >= WORD_LEN || state.score < COST_REVEAL;
  el.btnDead.disabled = state.gameOver || state.score < COST_DEAD || getAvailableDeadLetters().length === 0;
  el.btnSentence.disabled = state.gameOver || state.sentenceUsed || state.score < COST_SENTENCE;
  el.btnRadar.disabled = state.gameOver || state.radarUsed || state.score < COST_RADAR;
}

function shakeCurrentRow() {
  const rowEl = el.grid.children[state.currentRow];
  if (!rowEl || !rowEl.animate) return;
  rowEl.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(-7px)" },
      { transform: "translateX(7px)" },
      { transform: "translateX(-5px)" },
      { transform: "translateX(5px)" },
      { transform: "translateX(0)" }
    ],
    { duration: 360, easing: "ease-out" }
  );
}

// =========================================================================
// 7. ROUND LIFECYCLE & BLITZ MODE
// =========================================================================
function stopBlitzTimer() {
  if (state.blitzTimerId) {
    clearInterval(state.blitzTimerId);
    state.blitzTimerId = null;
  }
}

function startBlitzClock() {
  if (state.blitzRunning || state.mode !== "blitz") return;
  state.blitzRunning = true;
  let lastTickSec = Math.ceil(state.blitzTimeLeft);
  renderBlitzBar();

  state.blitzTimerId = setInterval(() => {
    state.blitzTimeLeft = Math.max(0, state.blitzTimeLeft - 0.1);
    const ceilSec = Math.ceil(state.blitzTimeLeft);
    if (ceilSec <= 10 && ceilSec > 0 && ceilSec !== lastTickSec) {
      lastTickSec = ceilSec;
      playSound("tick");
    }
    renderBlitzBar();
    if (state.blitzTimeLeft <= 0) {
      finishBlitzSession();
    }
  }, 100);
}

function finishBlitzSession() {
  stopBlitzTimer();
  state.blitzRunning = false;
  state.gameOver = true;
  if (state.blitzRunScore > state.profile.bestBlitzScore) {
    state.profile.bestBlitzScore = state.blitzRunScore;
    saveProfile();
  }
  renderStatsAndLabels();
  openBlitzSummaryModal();
}

function resetBlitzState() {
  stopBlitzTimer();
  state.blitzRunning = false;
  state.blitzTimeLeft = BLITZ_START_SEC;
  state.blitzCombo = 1.0;
  state.blitzMaxCombo = 1.0;
  state.blitzRunScore = 0;
  state.blitzSolvedCount = 0;
  state.blitzWords = [];
}

function startNewRound(keepBlitzSession = false) {
  clearEndModalTimer();
  closeAllModals();
  const t = UI_TEXT[state.lang];

  if (state.mode !== "blitz" || !keepBlitzSession) {
    if (state.mode === "blitz") resetBlitzState();
    else stopBlitzTimer();
  }

  const obj = drawNextWord(state.lang, state.level);
  state.targetObj = obj;
  state.targetWord = normalizeUpper(obj.kelime, state.lang);
  state.score = state.mode === "hard" ? HARD_SCORE : CLASSIC_SCORE;
  state.currentRow = 0;
  state.guesses = [];
  state.currentSlots = [null, null, null, null, null];
  state.lockedSlots = [null, null, null, null, null];
  state.solvedIndices = new Set();
  state.keyStates = Object.create(null);
  state.termHintUsed = false;
  state.sentenceUsed = false;
  state.radarUsed = false;
  state.jokersUsedCount = 0;
  state.isAnimating = false;
  state.gameOver = false;
  state.won = false;
  state.lastEarnedXp = 0;

  buildGridDOM(true);
  buildKeyboardDOM(!keepBlitzSession);

  // Check if Daily already played today for this (lang, level)
  if (state.mode === "daily") {
    const dKey = getDailyKey(state.lang, state.level);
    const savedDaily = state.profile.dailyHistory[dKey];
    if (savedDaily) {
      state.guesses = savedDaily.guesses;
      state.score = savedDaily.score;
      state.gameOver = true;
      state.won = savedDaily.won;
      state.currentRow = savedDaily.guesses.length;
      savedDaily.guesses.forEach((g) => {
        for (let i = 0; i < WORD_LEN; i++) upgradeKeyState(g.word[i], g.evals[i]);
      });
      syncKeyboardColors();
      renderGrid();
      renderStatsAndLabels();
      setStatus(t.dailyDoneStatus(state.level, findNextUnplayedDailyLevel(state.lang, state.level)));
      state.endModalTimerId = setTimeout(() => {
        state.endModalTimerId = null;
        openEndModal(true);
      }, 120);
      return;
    }
  }

  renderGrid();
  renderStatsAndLabels();

  if (state.mode === "hard") setStatus(t.hardStartMsg);
  else if (state.mode === "daily") setStatus(t.dailyStartMsg(todayStr()));
  else if (state.mode === "blitz") {
    if (!keepBlitzSession) setStatus(t.blitzReadyMsg);
  } else setStatus(t.startMsg);
}

// =========================================================================
// 8. INPUT & GUESS SUBMISSION
// =========================================================================
function isAnyModalOpen() {
  return (
    el.modalBackdrop.classList.contains("open") ||
    el.vaultBackdrop.classList.contains("open") ||
    el.statsBackdrop.classList.contains("open") ||
    el.blitzBackdrop.classList.contains("open")
  );
}

function handleInputKey(key) {
  if (state.isAnimating) return;

  if (el.modalBackdrop.classList.contains("open")) {
    if (key === "ENTER" && Date.now() - state.modalOpenedAt > 250) {
      handleModalPrimaryAction();
    }
    return;
  }

  if (isAnyModalOpen()) return;
  if (state.gameOver) return;

  if (state.mode === "blitz" && !state.blitzRunning) {
    startBlitzClock();
  }

  if (key === "ENTER") {
    pulseVirtualKey("ENTER");
    submitCurrentGuess();
    return;
  }

  if (key === "BACK") {
    pulseVirtualKey("BACK");
    for (let i = WORD_LEN - 1; i >= 0; i--) {
      if (state.lockedSlots[i] === null && state.currentSlots[i] !== null) {
        state.currentSlots[i] = null;
        playSound("tap");
        renderActiveRow();
        return;
      }
    }
    return;
  }

  const upper = normalizeUpper(key, state.lang);
  if (upper.length !== 1 || !ALPHABETS[state.lang].has(upper)) return;
  pulseVirtualKey(upper);

  for (let i = 0; i < WORD_LEN; i++) {
    if (state.currentSlots[i] === null) {
      state.currentSlots[i] = upper;
      playSound("tap");
      renderActiveRow(i);
      return;
    }
  }
}

function buildWittyPostGuessMessage(evals, attemptNumber, isWin, isLoss) {
  const t = UI_TEXT[state.lang];
  if (isWin) {
    if (attemptNumber === 1) return t.winFirst;
    if (state.targetObj && state.targetObj.seviye === "C2") return t.winC2;
    if (state.jokersUsedCount === 0 && attemptNumber <= 3) return t.winNoJoker;
    if (attemptNumber === MAX_ATTEMPTS) return t.winLast;
    return t.winNormal(attemptNumber);
  }
  if (isLoss) return t.lossMsg(state.targetWord);

  const greenCount = evals.filter((e) => e === "correct").length;
  const yellowCount = evals.filter((e) => e === "present").length;
  const hitCount = greenCount + yellowCount;

  if (attemptNumber === 1 && hitCount === 0) return t.firstZero;
  if (attemptNumber === MAX_ATTEMPTS - 1) return t.fourthLeft;
  if (yellowCount >= 4 && greenCount === 0) return t.allYellow;
  if (greenCount >= 3) return t.almostThere;
  if (attemptNumber === 1 && hitCount >= 3) return t.strongStart;
  if (hitCount === 0) return t.zeroHitLater;
  return t.normalStep;
}

function submitCurrentGuess() {
  const t = UI_TEXT[state.lang];
  if (state.currentSlots.some((ch) => ch === null)) {
    shakeCurrentRow();
    playSound("bad");
    setStatus(t.incompleteMsg);
    return;
  }

  const guess = state.currentSlots.join("");
  if (state.guesses.some((g) => g.word === guess)) {
    shakeCurrentRow();
    playSound("bad");
    setStatus(t.duplicateMsg);
    return;
  }

  if (state.mode === "hard") {
    const check = validateHardMode(guess, state.guesses);
    if (!check.ok) {
      shakeCurrentRow();
      playSound("bad");
      setStatus(check.type === "green" ? t.hardGreenErr(check.pos, check.ch) : t.hardYellowErr(check.ch));
      return;
    }
  }

  const evals = evaluateGuess(guess, state.targetWord);
  const rowIdx = state.currentRow;
  state.guesses.push({ word: guess, evals });
  state.isAnimating = true;

  const won = evals.every((e) => e === "correct");
  const lost = !won && state.guesses.length >= MAX_ATTEMPTS;

  if (!won) {
    const pen = state.mode === "hard" ? HARD_PENALTY : CLASSIC_PENALTY;
    state.score = Math.max(0, state.score - pen);
    if (state.mode !== "blitz") {
      spawnDelta(el.scoreVal.parentElement, `-${pen}P`, "penalty");
    }
  }

  for (let i = 0; i < WORD_LEN; i++) {
    if (evals[i] === "correct") state.solvedIndices.add(i);
    upgradeKeyState(guess[i], evals[i]);
  }

  const rowEl = el.grid.children[rowIdx];
  const stepDelay = state.mode === "blitz" ? 55 : 95;
  const halfFlipMs = state.mode === "blitz" ? 85 : 140;
  document.documentElement.style.setProperty("--flip-half", `${halfFlipMs}ms`);
  for (let i = 0; i < WORD_LEN; i++) {
    const tile = rowEl.children[i];
    tile.textContent = guess[i];
    setTimeout(() => {
      tile.className = "tile filled flip-in";
      setTimeout(() => {
        tile.className = `tile ${evals[i]} flip-out`;
        playSound(`flip_${evals[i]}`);
      }, halfFlipMs);
    }, i * stepDelay);
  }

  const totalAnimMs = WORD_LEN * stepDelay + halfFlipMs * 2 + 40;
  setTimeout(() => {
    state.isAnimating = false;
    syncKeyboardColors();

    if (won || lost) {
      handleRoundEnd(won, rowEl);
    } else {
      state.currentRow += 1;
      state.currentSlots = state.lockedSlots.slice();
      renderActiveRow();
      renderStatsAndLabels();
      setStatus(buildWittyPostGuessMessage(evals, state.guesses.length, false, false));
    }
  }, totalAnimMs);
}

function handleRoundEnd(won, rowEl) {
  const t = UI_TEXT[state.lang];
  const p = state.profile;
  const attempts = state.guesses.length;
  const wKey = wordKey(state.lang, state.targetWord);

  p.gamesPlayed += 1;
  if (won) {
    p.gamesWon += 1;
    p.streak += 1;
    if (p.streak > p.bestStreak) p.bestStreak = p.streak;
    p.distribution[attempts] = (p.distribution[attempts] || 0) + 1;
    p.discovered[wKey] = "won";

    // Victory wave animation
    if (rowEl) {
      for (let i = 0; i < WORD_LEN; i++) {
        setTimeout(() => rowEl.children[i].classList.add("win-bounce"), i * 65);
      }
    }
    playSound("win");
  } else {
    p.streak = 0;
    p.distribution.X = (p.distribution.X || 0) + 1;
    if (!p.discovered[wKey]) p.discovered[wKey] = "missed";
    playSound("bad");
  }

  // XP calculation
  let earnedXp = won ? (50 + (MAX_ATTEMPTS - attempts + 1) * 20) : 15;
  if (state.mode === "hard" && won) earnedXp = Math.round(earnedXp * 1.5);
  if (state.jokersUsedCount === 0 && won) earnedXp += 25;
  p.xp += earnedXp;
  state.lastEarnedXp = earnedXp;

  if (state.mode === "daily") {
    const dKey = getDailyKey(state.lang, state.level);
    p.dailyHistory[dKey] = {
      won,
      guesses: state.guesses,
      score: state.score,
      word: state.targetWord
    };
  }

  if (state.mode === "blitz") {
    state.blitzWords.push({ obj: state.targetObj, lang: state.lang, won });
    if (won) {
      state.blitzSolvedCount += 1;
      const gained = Math.round(state.score * state.blitzCombo);
      state.blitzRunScore += gained;
      state.blitzCombo = Math.min(4.0, +(state.blitzCombo + 0.5).toFixed(1));
      if (state.blitzCombo > state.blitzMaxCombo) state.blitzMaxCombo = state.blitzCombo;
      state.blitzTimeLeft = Math.min(BLITZ_MAX_SEC, state.blitzTimeLeft + BLITZ_SOLVE_BONUS_SEC);
      spawnDelta(el.blitzTimer, `+${BLITZ_SOLVE_BONUS_SEC}s`, "bonus");
      spawnDelta(el.scoreVal.parentElement, `+${gained}P`, "bonus");
      setStatus(t.blitzSolved(state.targetWord, state.blitzCombo));
    } else {
      state.blitzCombo = 1.0;
      state.blitzTimeLeft = Math.max(0, state.blitzTimeLeft - BLITZ_FAIL_PENALTY_SEC);
      spawnDelta(el.blitzTimer, `-${BLITZ_FAIL_PENALTY_SEC}s`, "penalty");
      setStatus(t.blitzMissed(state.targetWord));
    }
    checkAchievements(won, attempts);
    saveProfile();
    renderStatsAndLabels();
    if (state.blitzTimeLeft > 0 && state.blitzRunning) {
      setTimeout(() => {
        if (state.mode === "blitz" && state.blitzRunning) startNewRound(true);
      }, 650);
    } else if (state.blitzTimeLeft <= 0) {
      finishBlitzSession();
    }
    return;
  }

  state.gameOver = true;
  state.won = won;
  checkAchievements(won, attempts);
  saveProfile();

  const lastEvals = state.guesses[attempts - 1].evals;
  setStatus(buildWittyPostGuessMessage(lastEvals, attempts, won, !won));
  renderStatsAndLabels();
  state.endModalTimerId = setTimeout(() => {
    state.endModalTimerId = null;
    openEndModal(false);
  }, 380);
}

// =========================================================================
// 9. 5 TACTICAL JOKER ABILITIES
// =========================================================================
function spendJoker(cost, msg) {
  state.score -= cost;
  state.jokersUsedCount += 1;
  playSound("joker");
  spawnDelta(el.scoreVal.parentElement, `-${cost}P`, "penalty");
  renderStatsAndLabels();
  setStatus(msg);
}

function useTermHint() {
  const t = UI_TEXT[state.lang];
  if (state.gameOver || state.isAnimating || state.termHintUsed) return;
  if (state.score < COST_HINT) { playSound("bad"); return setStatus(t.lowScoreMsg); }
  state.termHintUsed = true;
  spendJoker(COST_HINT, t.hintUsedMsg);
}

function useRevealLetter() {
  const t = UI_TEXT[state.lang];
  if (state.gameOver || state.isAnimating) return;
  const candidates = [];
  for (let i = 0; i < WORD_LEN; i++) {
    if (!state.solvedIndices.has(i) && state.lockedSlots[i] === null) candidates.push(i);
  }
  if (candidates.length === 0) return setStatus(t.noRevealMsg);
  if (state.score < COST_REVEAL) { playSound("bad"); return setStatus(t.lowScoreMsg); }

  const idx = candidates[Math.floor(Math.random() * candidates.length)];
  const letter = state.targetWord[idx];
  state.lockedSlots[idx] = letter;
  state.currentSlots[idx] = letter;
  state.solvedIndices.add(idx);
  upgradeKeyState(letter, "correct");
  syncKeyboardColors();
  renderActiveRow(-1, idx);
  spendJoker(COST_REVEAL, t.revealUsedMsg);
}

function useEliminateDeadLetters() {
  const t = UI_TEXT[state.lang];
  if (state.gameOver || state.isAnimating) return;
  const available = getAvailableDeadLetters();
  if (available.length === 0) return setStatus(t.noDeadMsg);
  if (state.score < COST_DEAD) { playSound("bad"); return setStatus(t.lowScoreMsg); }

  const picked = shuffleArray(available).slice(0, Math.min(4, available.length));
  picked.forEach((ch) => upgradeKeyState(ch, "absent"));
  syncKeyboardColors();
  picked.forEach((ch) => {
    const keyBtn = el.keyboard.querySelector(`.kb-key[data-key="${ch}"]`);
    if (keyBtn && keyBtn.animate) {
      keyBtn.animate(
        [
          { transform: "scale(1.06)", opacity: 0.7 },
          { transform: "scale(1)", opacity: 1 }
        ],
        { duration: 360, easing: "ease-out" }
      );
    }
  });
  spendJoker(COST_DEAD, t.deadUsedMsg(picked.length));
}

function useSentenceClue() {
  const t = UI_TEXT[state.lang];
  if (state.gameOver || state.isAnimating || state.sentenceUsed) return;
  if (state.score < COST_SENTENCE) { playSound("bad"); return setStatus(t.lowScoreMsg); }
  state.sentenceUsed = true;
  spendJoker(COST_SENTENCE, t.sentenceUsedMsg);
}

function useRadarClue() {
  const t = UI_TEXT[state.lang];
  if (state.gameOver || state.isAnimating || state.radarUsed) return;
  if (state.score < COST_RADAR) { playSound("bad"); return setStatus(t.lowScoreMsg); }
  state.radarUsed = true;
  spendJoker(COST_RADAR, t.radarUsedMsg);
}

// =========================================================================
// 10. MODALS: END WORD CARD, VAULT & FLASHCARDS, STATS, BLITZ SUMMARY
// =========================================================================
function closeAllModals() {
  clearEndModalTimer();
  el.modalBackdrop.classList.remove("open");
  el.vaultBackdrop.classList.remove("open");
  el.statsBackdrop.classList.remove("open");
  el.blitzBackdrop.classList.remove("open");
}

function syncStarButton(btn, lang, kelime) {
  const t = UI_TEXT[state.lang];
  const starred = !!state.profile.starred[wordKey(lang, kelime)];
  btn.textContent = starred ? t.savedStar : t.saveStar;
}

function toggleStar(lang, kelime) {
  const key = wordKey(lang, kelime);
  if (state.profile.starred[key]) delete state.profile.starred[key];
  else state.profile.starred[key] = true;
  saveProfile();
}

function openEndModal(alreadyDoneDaily = false) {
  const t = UI_TEXT[state.lang];
  const obj = state.targetObj;
  el.modalOutcome.textContent = alreadyDoneDaily ? t.dailyDoneOutcome : (state.won ? t.wonOutcome : t.lostOutcome);
  const used = state.won ? state.guesses.length : "X";
  el.modalMeta.textContent = `${used}/${MAX_ATTEMPTS} • ${state.score}P • ${t.streakLabel}: ${state.profile.streak}`;

  el.modalWordRow.innerHTML = "";
  for (let i = 0; i < WORD_LEN; i++) {
    const box = document.createElement("div");
    box.className = "modal-letter" + (state.won ? " won" : "");
    box.style.animationDelay = `${i * 65}ms`;
    box.textContent = state.targetWord[i];
    el.modalWordRow.appendChild(box);
  }

  el.modalLevel.textContent = obj.seviye;
  el.modalType.textContent = normalizeUpper(obj.tur, state.lang);
  el.modalXp.textContent = alreadyDoneDaily ? "DAILY" : `+${state.lastEarnedXp} XP`;
  el.modalMeaning.textContent = obj.terim_anlami;
  el.modalExample.textContent = `"${obj.ornek_cumle}"`;
  syncStarButton(el.btnModalStar, state.lang, state.targetWord);
  el.btnNewWord.textContent = getModalPrimaryActionConfig().label;

  state.modalOpenedAt = Date.now();
  el.modalBackdrop.classList.add("open");
}

function copyShareResult() {
  const t = UI_TEXT[state.lang];
  const used = state.won ? state.guesses.length : "X";
  const modeTag = state.mode === "hard" ? "*" : "";
  const lines = [`WORDLE // CEFR (${state.lang} • ${state.targetObj.seviye}) ${used}/${MAX_ATTEMPTS}${modeTag} — ${state.score}P`];
  state.guesses.forEach((g) => {
    lines.push(g.evals.map((e) => (e === "correct" ? "🟩" : e === "present" ? "🟨" : "⬛")).join(""));
  });
  const text = lines.join("\n");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(t.copiedToast)).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(UI_TEXT[state.lang].copiedToast);
  } catch (_) {}
  ta.remove();
}

// Vault & Flashcards
function getFilteredVaultWords() {
  const all = getAllWordsFlat(state.vaultLang);
  const q = normalizeUpper(state.vaultSearch.trim(), state.vaultLang);
  return all.filter((item) => {
    if (state.vaultLevel !== "ALL" && item.seviye !== state.vaultLevel) return false;
    const k = wordKey(state.vaultLang, item.kelime);
    const status = state.profile.discovered[k];
    if (state.vaultStatus === "discovered" && !status) return false;
    if (state.vaultStatus === "starred" && !state.profile.starred[k]) return false;
    if (state.vaultStatus === "missed" && status !== "missed") return false;
    if (q) {
      const mUpper = normalizeUpper(item.terim_anlami, state.vaultLang);
      if (!item.kelime.includes(q) && !mUpper.includes(q)) return false;
    }
    return true;
  });
}

function renderVaultModal() {
  const t = UI_TEXT[state.lang];
  el.vaultTitle.textContent = t.vaultTitle;
  el.btnCloseVault.textContent = t.closeBtn;
  el.vaultSearch.placeholder = t.searchPlaceholder;
  el.btnFlashcardToggle.textContent = state.flashcardMode ? t.listBtn : t.flashcardBtn;
  el.btnFlashcardToggle.classList.toggle("active-toggle", state.flashcardMode);

  el.vaultLangGroup.querySelectorAll(".seg-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.vlang === state.vaultLang);
  });
  el.vaultStatusGroup.querySelectorAll(".seg-btn").forEach((b) => {
    b.textContent = t.vStatuses[b.dataset.vstatus];
    b.classList.toggle("active", b.dataset.vstatus === state.vaultStatus);
  });
  el.vaultLevelGroup.querySelectorAll(".seg-btn").forEach((b) => {
    if (b.dataset.vlevel === "ALL") b.textContent = t.allLevels;
    b.classList.toggle("active", b.dataset.vlevel === state.vaultLevel);
  });

  const filtered = getFilteredVaultWords();
  el.vaultCountLine.textContent = t.countShowing(filtered.length);

  if (state.flashcardMode) {
    el.vaultList.style.display = "none";
    el.flashcardPane.style.display = "flex";
    state.fcList = filtered;
    if (state.fcIndex >= filtered.length) state.fcIndex = 0;
    renderFlashcard();
    return;
  }

  el.flashcardPane.style.display = "none";
  el.vaultList.style.display = "flex";
  el.vaultList.innerHTML = "";

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "modal-text";
    empty.style.color = "#a3a3a3";
    empty.textContent = t.emptyVault;
    el.vaultList.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  filtered.slice(0, 200).forEach((item) => {
    const card = document.createElement("div");
    card.className = "vault-card";
    const key = wordKey(state.vaultLang, item.kelime);
    const isStarred = !!state.profile.starred[key];
    const disc = state.profile.discovered[key];

    const head = document.createElement("div");
    head.className = "vault-card-head";

    const left = document.createElement("div");
    left.className = "vault-card-left";
    left.innerHTML = `<span class="vault-word">${item.kelime}</span> <span class="badge filled">${item.seviye}</span> <span class="badge">${normalizeUpper(item.tur, state.vaultLang)}</span>` +
      (disc ? `<span class="badge">${disc === "won" ? "✓" : "✕"}</span>` : "");

    const starBtn = document.createElement("button");
    starBtn.type = "button";
    starBtn.className = "star-btn" + (isStarred ? " starred" : "");
    starBtn.textContent = isStarred ? "★" : "☆";
    starBtn.addEventListener("click", () => {
      toggleStar(state.vaultLang, item.kelime);
      renderVaultModal();
    });

    head.appendChild(left);
    head.appendChild(starBtn);

    const meaning = document.createElement("div");
    meaning.className = "modal-text";
    meaning.textContent = item.terim_anlami;

    const ex = document.createElement("div");
    ex.className = "modal-example";
    ex.textContent = `"${item.ornek_cumle}"`;

    card.appendChild(head);
    card.appendChild(meaning);
    card.appendChild(ex);
    fragment.appendChild(card);
  });
  el.vaultList.appendChild(fragment);
}

function renderFlashcard(slide = false) {
  const t = UI_TEXT[state.lang];
  el.fcFlipHint.textContent = t.fcFlipHint;
  el.fcPrev.textContent = t.fcPrev;
  el.fcNext.textContent = t.fcNext;
  el.fcShuffle.textContent = t.fcShuffle;

  if (slide && el.flashcard.animate) {
    el.flashcard.animate(
      [
        { opacity: 0.5, transform: "translateX(12px)" },
        { opacity: 1, transform: "translateX(0)" }
      ],
      { duration: 220, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
    );
  }

  if (state.fcList.length === 0) {
    el.flashcard.classList.remove("is-flipped");
    el.fcLevel.textContent = "-";
    el.fcWord.textContent = "---";
    el.fcBackLevel.textContent = "-";
    el.fcBackType.textContent = "";
    el.fcMeaning.textContent = "";
    el.fcExample.textContent = "";
    el.fcCounter.textContent = "0 / 0";
    return;
  }

  const item = state.fcList[state.fcIndex];
  el.flashcard.classList.toggle("is-flipped", state.fcFlipped);
  el.fcLevel.textContent = item.seviye;
  el.fcWord.textContent = item.kelime;
  el.fcBackLevel.textContent = item.seviye;
  el.fcBackType.textContent = normalizeUpper(item.tur, state.vaultLang);
  el.fcMeaning.textContent = item.terim_anlami;
  el.fcExample.textContent = `"${item.ornek_cumle}"`;
  el.fcStar.textContent = state.profile.starred[wordKey(state.vaultLang, item.kelime)] ? "★" : "☆";
  el.fcCounter.textContent = `${state.fcIndex + 1} / ${state.fcList.length}`;
}

function openVaultModal() {
  closeAllModals();
  state.vaultLang = state.lang;
  renderVaultModal();
  el.vaultBackdrop.classList.add("open");
}

// Stats Modal
function openStatsModal() {
  closeAllModals();
  const t = UI_TEXT[state.lang];
  const p = state.profile;
  el.statsTitle.textContent = t.statsTitle;
  el.btnCloseStats.textContent = t.closeBtn;
  el.distLabel.textContent = t.distLabel;
  el.masteryLabel.textContent = `${t.masteryLabel} (${state.lang})`;
  el.achLabel.textContent = t.achLabel;

  const rank = getRankInfo(p.xp);
  el.statsRank.textContent = rank.current[state.lang];
  el.statsXpText.textContent = rank.next ? `${p.xp} / ${rank.next.xp} XP` : `${p.xp} XP (MAX)`;
  el.statsXpFill.style.width = "0%";
  el.statsXpFill.dataset.targetWidth = `${rank.pct}%`;

  const winPct = p.gamesPlayed ? Math.round((p.gamesWon / p.gamesPlayed) * 100) : 0;
  const totalSolved = Object.values(p.discovered).filter((v) => v === "won").length;
  const metrics = [
    [p.gamesPlayed, t.metricsLabels.games],
    [`${winPct}%`, t.metricsLabels.winPct],
    [p.streak, t.metricsLabels.streak],
    [p.bestStreak, t.metricsLabels.bestStreak],
    [p.bestBlitzScore, t.metricsLabels.bestBlitz],
    [`${totalSolved}/1000`, t.metricsLabels.solved]
  ];
  el.metricsGrid.innerHTML = metrics.map(([val, lbl]) => `
    <div class="metric-box"><div class="metric-num">${val}</div><div class="metric-lbl">${lbl}</div></div>
  `).join("");

  const distKeys = ["1", "2", "3", "4", "5", "X"];
  const maxDist = Math.max(1, ...distKeys.map((k) => p.distribution[k] || 0));
  el.distChart.innerHTML = distKeys.map((k) => {
    const val = p.distribution[k] || 0;
    const w = Math.round((val / maxDist) * 100);
    return `
      <div class="dist-row">
        <span>${k}</span>
        <div class="dist-bar-wrap"><div class="dist-bar-fill ${k !== "X" ? "green" : ""}" style="width:0%" data-target-width="${w}%"></div></div>
        <span>${val}</span>
      </div>
    `;
  }).join("");

  el.masteryGrid.innerHTML = LEVELS.map((lv) => {
    const pool = getPool(state.lang, lv);
    const solved = pool.filter((item) => p.discovered[wordKey(state.lang, item.kelime)] === "won").length;
    const pct = pool.length ? Math.round((solved / pool.length) * 100) : 0;
    return `
      <div class="mastery-row">
        <span>${lv}</span>
        <div class="dist-bar-wrap"><div class="dist-bar-fill" style="width:0%" data-target-width="${pct}%"></div></div>
        <span>${solved}/${pool.length}</span>
      </div>
    `;
  }).join("");

  el.achievementsGrid.innerHTML = ACHIEVEMENTS_DEF.map((a) => {
    const unlocked = !!p.achievements[a.id];
    return `
      <div class="ach-card ${unlocked ? "unlocked" : ""}">
        <div class="ach-title">${unlocked ? "✓ " : "○ "}${a[state.lang][0]}</div>
        <div class="ach-desc">${a[state.lang][1]}</div>
      </div>
    `;
  }).join("");

  el.statsBackdrop.classList.add("open");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      el.statsXpFill.style.width = el.statsXpFill.dataset.targetWidth || "0%";
      el.statsBackdrop.querySelectorAll(".dist-bar-fill[data-target-width]").forEach((bar) => {
        bar.style.width = bar.dataset.targetWidth;
      });
    });
  });
}

function openBlitzSummaryModal() {
  closeAllModals();
  const t = UI_TEXT[state.lang];
  el.blitzSummaryTitle.textContent = t.blitzSummaryTitle;
  el.btnCloseBlitz.textContent = t.closeBtn;
  el.blitzWordsLabel.textContent = t.blitzWordsLabel;
  el.btnBlitzReplay.textContent = t.blitzReplay;

  el.blitzSummaryMetrics.innerHTML = `
    <div class="metric-box"><div class="metric-num">${state.blitzRunScore}</div><div class="metric-lbl">${t.scoreLabel}</div></div>
    <div class="metric-box"><div class="metric-num">${state.blitzSolvedCount}</div><div class="metric-lbl">${t.metricsLabels.solved}</div></div>
    <div class="metric-box"><div class="metric-num">x${state.blitzMaxCombo.toFixed(1)}</div><div class="metric-lbl">MAX COMBO</div></div>
  `;

  el.blitzSummaryList.innerHTML = "";
  state.blitzWords.forEach(({ obj, lang, won }) => {
    const card = document.createElement("div");
    card.className = "vault-card";
    const key = wordKey(lang, obj.kelime);
    const isStarred = !!state.profile.starred[key];

    const head = document.createElement("div");
    head.className = "vault-card-head";
    head.innerHTML = `<div class="vault-card-left"><span class="vault-word">${obj.kelime}</span> <span class="badge filled">${obj.seviye}</span> <span class="badge">${won ? "✓" : "✕"}</span></div>`;
    const starBtn = document.createElement("button");
    starBtn.type = "button";
    starBtn.className = "star-btn" + (isStarred ? " starred" : "");
    starBtn.textContent = isStarred ? "★" : "☆";
    starBtn.addEventListener("click", () => {
      toggleStar(lang, obj.kelime);
      starBtn.classList.toggle("starred");
      starBtn.textContent = state.profile.starred[key] ? "★" : "☆";
    });
    head.appendChild(starBtn);

    const meaning = document.createElement("div");
    meaning.className = "modal-text";
    meaning.textContent = obj.terim_anlami;
    card.appendChild(head);
    card.appendChild(meaning);
    el.blitzSummaryList.appendChild(card);
  });

  el.blitzBackdrop.classList.add("open");
}

// =========================================================================
// 11. EVENT LISTENERS & BOOTSTRAP
// =========================================================================
function bindEvents() {
  el.modeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mode]");
    if (!btn) return;
    btn.blur();
    if (btn.dataset.mode !== state.mode) {
      state.mode = btn.dataset.mode;
      startNewRound(false);
    }
  });

  el.langGroup.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lang]");
    if (!btn) return;
    btn.blur();
    if (btn.dataset.lang !== state.lang) {
      state.lang = btn.dataset.lang;
      startNewRound(false);
    }
  });

  el.levelGroup.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-level]");
    if (!btn) return;
    btn.blur();
    if (btn.dataset.level !== state.level) {
      state.level = btn.dataset.level;
      startNewRound(false);
    }
  });

  el.btnTheme.addEventListener("click", (e) => {
    e.currentTarget.blur();
    const idx = THEMES.indexOf(state.profile.theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    state.profile.theme = next;
    applyTheme();
    saveProfile();
    playSound("tap");
    renderStatsAndLabels();
    showToast(`${UI_TEXT[state.lang].themePrefix}: ${next.toUpperCase()}`, "theme");
  });

  el.btnSound.addEventListener("click", (e) => {
    e.currentTarget.blur();
    state.profile.soundEnabled = !state.profile.soundEnabled;
    saveProfile();
    renderStatsAndLabels();
  });

  el.btnHint.addEventListener("click", (e) => { e.currentTarget.blur(); useTermHint(); });
  el.btnReveal.addEventListener("click", (e) => { e.currentTarget.blur(); useRevealLetter(); });
  el.btnDead.addEventListener("click", (e) => { e.currentTarget.blur(); useEliminateDeadLetters(); });
  el.btnSentence.addEventListener("click", (e) => { e.currentTarget.blur(); useSentenceClue(); });
  el.btnRadar.addEventListener("click", (e) => { e.currentTarget.blur(); useRadarClue(); });

  el.btnBlitzAction.addEventListener("click", (e) => { e.currentTarget.blur(); startBlitzClock(); });
  el.btnBlitzSkip.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (!state.blitzRunning || state.isAnimating) return;
    state.blitzWords.push({ obj: state.targetObj, lang: state.lang, won: false });
    state.blitzCombo = 1.0;
    state.blitzTimeLeft = Math.max(0, state.blitzTimeLeft - BLITZ_FAIL_PENALTY_SEC);
    setStatus(UI_TEXT[state.lang].blitzMissed(state.targetWord));
    if (state.blitzTimeLeft <= 0) finishBlitzSession();
    else startNewRound(true);
  });

  el.btnNewWord.addEventListener("click", (e) => { e.currentTarget.blur(); handleModalPrimaryAction(); });
  el.btnCloseModal.addEventListener("click", closeAllModals);
  el.btnShare.addEventListener("click", (e) => { e.currentTarget.blur(); copyShareResult(); });
  el.btnModalStar.addEventListener("click", (e) => {
    e.currentTarget.blur();
    toggleStar(state.lang, state.targetWord);
    syncStarButton(el.btnModalStar, state.lang, state.targetWord);
  });

  el.btnOpenVault.addEventListener("click", (e) => { e.currentTarget.blur(); openVaultModal(); });
  el.btnCloseVault.addEventListener("click", closeAllModals);
  el.btnOpenStats.addEventListener("click", (e) => { e.currentTarget.blur(); openStatsModal(); });
  el.btnCloseStats.addEventListener("click", closeAllModals);
  el.btnCloseBlitz.addEventListener("click", closeAllModals);
  el.btnBlitzReplay.addEventListener("click", () => {
    startNewRound(false);
    startBlitzClock();
  });

  // Vault controls
  el.vaultLangGroup.addEventListener("click", (e) => {
    const b = e.target.closest("[data-vlang]");
    if (!b) return;
    state.vaultLang = b.dataset.vlang;
    state.fcIndex = 0;
    state.fcFlipped = false;
    renderVaultModal();
  });
  el.vaultStatusGroup.addEventListener("click", (e) => {
    const b = e.target.closest("[data-vstatus]");
    if (!b) return;
    state.vaultStatus = b.dataset.vstatus;
    state.fcIndex = 0;
    state.fcFlipped = false;
    renderVaultModal();
  });
  el.vaultLevelGroup.addEventListener("click", (e) => {
    const b = e.target.closest("[data-vlevel]");
    if (!b) return;
    state.vaultLevel = b.dataset.vlevel;
    state.fcIndex = 0;
    state.fcFlipped = false;
    renderVaultModal();
  });
  el.vaultSearch.addEventListener("input", () => {
    state.vaultSearch = el.vaultSearch.value;
    state.fcIndex = 0;
    renderVaultModal();
  });
  el.btnFlashcardToggle.addEventListener("click", () => {
    state.flashcardMode = !state.flashcardMode;
    state.fcFlipped = false;
    renderVaultModal();
  });

  el.flashcard.addEventListener("click", () => {
    if (state.fcList.length === 0) return;
    state.fcFlipped = !state.fcFlipped;
    renderFlashcard(false);
  });
  el.fcPrev.addEventListener("click", () => {
    if (state.fcList.length === 0) return;
    state.fcIndex = (state.fcIndex - 1 + state.fcList.length) % state.fcList.length;
    state.fcFlipped = false;
    renderFlashcard(true);
  });
  el.fcNext.addEventListener("click", () => {
    if (state.fcList.length === 0) return;
    state.fcIndex = (state.fcIndex + 1) % state.fcList.length;
    state.fcFlipped = false;
    renderFlashcard(true);
  });
  el.fcShuffle.addEventListener("click", () => {
    if (state.fcList.length === 0) return;
    state.fcList = shuffleArray(state.fcList);
    state.fcIndex = 0;
    state.fcFlipped = false;
    renderFlashcard(true);
  });
  el.fcStar.addEventListener("click", () => {
    if (state.fcList.length === 0) return;
    const item = state.fcList[state.fcIndex];
    toggleStar(state.vaultLang, item.kelime);
    renderFlashcard();
  });

  // Backdrop click to close modals
  [el.modalBackdrop, el.vaultBackdrop, el.statsBackdrop, el.blitzBackdrop].forEach((bd) => {
    bd.addEventListener("click", (e) => {
      if (e.target === bd) closeAllModals();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "Escape" && isAnyModalOpen()) {
      closeAllModals();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") {
      e.preventDefault();
      handleInputKey("ENTER");
    } else if (e.key === "Backspace") {
      e.preventDefault();
      handleInputKey("BACK");
    } else if (e.key.length === 1) {
      handleInputKey(e.key);
    }
  });
}

if (typeof document !== "undefined") {
  loadProfile();
  applyTheme();
  bindEvents();
  startNewRound(false);
}
