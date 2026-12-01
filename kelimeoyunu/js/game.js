// LexiCube 3D — Main Gameplay, Level Abilities, Coin Shop, Dictionary & Scoreboard Engine

(function () {
  const STORAGE_KEY = "lexicube_3d_save_v1";

  // Keyboard Layouts
  const KEYBOARD_EN = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACK"]
  ];

  const KEYBOARD_TR = [
    ["E", "R", "T", "Y", "U", "I", "O", "P", "Ğ", "Ü"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ş", "İ"],
    ["ENTER", "Z", "C", "V", "B", "N", "M", "Ö", "Ç", "BACK"]
  ];

  const VOWELS_EN = new Set(["A", "E", "I", "O", "U"]);
  const VOWELS_TR = new Set(["A", "E", "I", "İ", "O", "Ö", "U", "Ü"]);

  // Special Abilities Unlocked at Each Player Level
  const SPECIAL_ABILITIES = [
    {
      id: "vowel_scan",
      unlockLevel: 1,
      type: "active",
      icon: "🔍",
      name: "Sesli Harf Feneri",
      shortDesc: "İlk harf türünü ve sesli sayısını bulur (Ücretsiz)",
      fullDesc: "Başlangıç özel yeteneğin! Her kelimede 1 kez ücretsiz olarak kelimenin sesli mi sessiz harfle mi başladığını ve toplam sesli harf sayısını analiz eder."
    },
    {
      id: "radar_yellow",
      unlockLevel: 2,
      type: "active",
      icon: "📡",
      name: "Radar Sezgisi",
      shortDesc: "Kelimedeki 1 harfi klavyede sarı yakar (Ücretsiz)",
      fullDesc: "Seviye 2 Yeteneği: Her turda 1 kez ücretsiz olarak kelimenin içinde kesinlikle bulunan bir harfi tespit edip klavyede sarı renkle işaretler."
    },
    {
      id: "gold_magnet",
      unlockLevel: 3,
      type: "passive",
      icon: "🧲",
      name: "Altın Mıknatısı",
      shortDesc: "+%35 Fazla Altın & Dükkânda %20 İndirim (Pasif)",
      fullDesc: "Seviye 3 Yeteneği: Kazandığın tüm altın ödüllerini %35 artırır ve İpucu Dükkânındaki tüm ipuçlarında kalıcı %20 indirim sağlar!"
    },
    {
      id: "shield_repair",
      unlockLevel: 4,
      type: "active",
      icon: "🛡️",
      name: "Kalkan Tamircisi",
      shortDesc: "Ücretsiz +1 Deneme Hakkı & Balon ekler",
      fullDesc: "Seviye 4 Yeteneği: Zorlandığın bir kelimede altın harcamadan ücretsiz 6. deneme satırı ve LexiBot'a ekstra koruma balonu ekler!"
    },
    {
      id: "laser_clean",
      unlockLevel: 5,
      type: "active",
      icon: "⚡",
      name: "Lazer Harf Eleme",
      shortDesc: "Klavyeden 4 yanlış harfi ücretsiz siler",
      fullDesc: "Seviye 5 Yeteneği: Tek dokunuşla kelimede bulunmayan 4 yanlış harfi klavyeden ücretsiz olarak devre dışı bırakır."
    },
    {
      id: "crystal_green",
      unlockLevel: 6,
      type: "active",
      icon: "💎",
      name: "Kristal Göz",
      shortDesc: "1 Yeşil Harfi doğru yerine ücretsiz sabitler",
      fullDesc: "Seviye 6 Yeteneği: Her turda 1 kez ücretsiz olarak doğru yerdeki bir harfi yeşil ipucu olarak doğrudan küp ızgarasına sabitler!"
    },
    {
      id: "polyglot_crown",
      unlockLevel: 7,
      type: "passive",
      icon: "👑",
      name: "Efsanevi Poliglot",
      shortDesc: "Otomatik Örnek Cümle & 1.5x Puan Çarpanı (Pasif)",
      fullDesc: "Seviye 7 Zirve Yeteneği: Her kelimenin başında örnek cümle ipucunu ücretsiz açar ve kazandığın tüm skor puanlarını 1.5 katına çıkarır!"
    }
  ];

  const RANK_TITLES = [
    "Çırak Kaşif",
    "Kelime Avcısı",
    "Terim Uzmanı",
    "Küp Ustası",
    "Dil Bilgesi",
    "Akademi Yıldızı",
    "Efsanevi Poliglot"
  ];

  const RIVAL_STUDENTS = [
    { name: "Zeynep K.", score: 2450, words: 16, badge: "🎓 C1" },
    { name: "Mert A.", score: 1820, words: 12, badge: "🚀 B2" },
    { name: "Elif S.", score: 1290, words: 9, badge: "⚡ B1" },
    { name: "Kerem T.", score: 780, words: 6, badge: "📘 A2" },
    { name: "Selin Y.", score: 420, words: 3, badge: "🌱 A1" }
  ];

  const BASE_PRICES = {
    letter: 30,
    eliminate: 20,
    sentence: 15,
    extra: 45
  };

  const LEVEL_SCORE_MULT = {
    A1: 1.0,
    A2: 1.2,
    B1: 1.45,
    B2: 1.75,
    C1: 2.1
  };

  // Persistent Player State
  let profile = loadProfile();

  // Current Round State
  let round = {
    lang: profile.lastLang || "en",
    selectedMode: profile.lastMode || "A1", // 'A1'|'A2'|'B1'|'B2'|'C1'|'FREE'
    entry: null,
    targetChars: [],
    maxRows: 5,
    currentRow: 0,
    guesses: [], // Array of { chars: [], states: [] }
    currentInput: [], // Sparse or sequential array of chars in current row
    pinnedGreens: {}, // index -> char revealed via hint/ability
    keyStates: {}, // char -> 'correct'|'present'|'absent'
    sentenceRevealed: false,
    extraRowUsed: false,
    usedAbilities: {}, // abilityId -> true for this round
    status: "playing", // 'playing' | 'won' | 'lost' | 'animating'
    pendingLevelUp: null
  };

  // Flashcard study index
  let activeDictTab = "learned";
  let flashcardList = [];
  let flashcardIdx = 0;

  function loadProfile() {
    const fallback = {
      studentName: "Öğrenci Kaşif",
      level: 1,
      xp: 0,
      coins: 120,
      score: 0,
      streak: 0,
      bestStreak: 0,
      roundsPlayed: 0,
      roundsWon: 0,
      learnedWords: {}, // key: `${lang}:${word}` -> { count, lastAt }
      recentKeys: [],
      lastLang: "en",
      lastMode: "A1"
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      return Object.assign(fallback, JSON.parse(raw));
    } catch (e) {
      return fallback;
    }
  }

  function saveProfile() {
    profile.lastLang = round.lang;
    profile.lastMode = round.selectedMode;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function xpNeededForNext(lvl) {
    return 60 + lvl * 35; // Lv1->2 needs 95 XP (~2 words!)
  }

  function hasAbility(id) {
    const ab = SPECIAL_ABILITIES.find((a) => a.id === id);
    return ab && profile.level >= ab.unlockLevel;
  }

  function getPrice(key) {
    const base = BASE_PRICES[key];
    return hasAbility("gold_magnet") ? Math.max(5, Math.round(base * 0.8)) : base;
  }

  // Locale-accurate uppercase helper (Crucial for Turkish İ / I / Ş / Ğ / Ü / Ö / Ç)
  function toLocaleUpper(str, lang) {
    if (!str) return "";
    return lang === "tr" ? str.toLocaleUpperCase("tr-TR") : str.toUpperCase();
  }

  function splitChars(word) {
    return Array.from(word);
  }

  function isValidLetter(ch, lang) {
    if (lang === "tr") {
      return /^[A-ZÇĞİÖŞÜ]$/.test(ch) && !["Q", "W", "X"].includes(ch);
    }
    return /^[A-Z]$/.test(ch);
  }

  // Pick a fresh word matching language & CEFR level (or any level in FREE mode)
  function pickWordEntry() {
    const pool = window.WORD_DATABASE.filter((item) => {
      if (item.lang !== round.lang) return false;
      if (round.selectedMode !== "FREE" && item.level !== round.selectedMode) return false;
      return true;
    });

    const unrecent = pool.filter((w) => !profile.recentKeys.includes(`${w.lang}:${w.word}`));
    const candidates = unrecent.length > 0 ? unrecent : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || window.WORD_DATABASE[0];

    const wKey = `${chosen.lang}:${chosen.word}`;
    profile.recentKeys.push(wKey);
    if (profile.recentKeys.length > 18) profile.recentKeys.shift();
    saveProfile();
    return chosen;
  }

  // Start a New Word Round
  function startNewRound() {
    const entry = pickWordEntry();
    const normWord = toLocaleUpper(entry.word.trim(), entry.lang);
    const chars = splitChars(normWord);

    round.entry = entry;
    round.targetChars = chars;
    round.maxRows = 5;
    round.currentRow = 0;
    round.guesses = [];
    round.currentInput = [];
    round.pinnedGreens = {};
    round.keyStates = {};
    round.sentenceRevealed = hasAbility("polyglot_crown");
    round.extraRowUsed = false;
    round.usedAbilities = {};
    round.status = "playing";

    Scene3D.resetRound(5);

    updateClueCard();
    renderBoard();
    renderKeyboard();
    updateHUD();
    renderQuickAbilities();
    updateShopButtons();
    updateLivesUI();

    setBotSpeech(
      `<strong>${entry.level}</strong> seviyesinde <strong>${chars.length} harfli</strong> bir kelime! Önce terim anlamını oku, 5 balonum patlamadan çöz!`
    );
  }

  function updateClueCard() {
    const e = round.entry;
    const langTag = e.lang === "tr" ? "TR" : "EN";
    const modeNote = round.selectedMode === "FREE" ? ` • 🎲 Serbest (${e.level})` : ` • ${e.level}`;

    document.getElementById("clue-level-badge").textContent = `${langTag}${modeNote}`;
    document.getElementById("clue-category-badge").textContent = e.category;
    document.getElementById("clue-length-badge").textContent = `${round.targetChars.length} Harf`;
    document.getElementById("clue-definition").textContent = e.definition;

    const extraBox = document.getElementById("extra-clue-box");
    const extraText = document.getElementById("extra-clue-text");
    if (round.sentenceRevealed) {
      const lastChar = round.targetChars[round.targetChars.length - 1];
      extraText.textContent = `"${e.example}" (Son harf ipucu: ...${lastChar})`;
      extraBox.classList.remove("hidden");
    } else {
      extraBox.classList.add("hidden");
    }
  }

  function renderBoard() {
    const grid = document.getElementById("cube-grid");
    grid.innerHTML = "";
    const wordLen = round.targetChars.length;

    for (let r = 0; r < round.maxRows; r++) {
      const rowEl = document.createElement("div");
      rowEl.className = "cube-row";
      rowEl.id = `cube-row-${r}`;

      const submitted = round.guesses[r];

      for (let c = 0; c < wordLen; c++) {
        const tile = document.createElement("div");
        tile.className = "cube-tile" + (wordLen >= 7 ? " wide-word" : "");
        tile.id = `tile-${r}-${c}`;

        if (submitted) {
          tile.textContent = submitted.chars[c];
          tile.classList.add(`state-${submitted.states[c]}`);
        } else if (r === round.currentRow && round.status === "playing") {
          const typedChar = round.currentInput[c];
          if (typedChar) {
            tile.textContent = typedChar;
            tile.classList.add("filled");
          } else if (round.pinnedGreens[c]) {
            const ghost = document.createElement("span");
            ghost.className = "hint-ghost";
            ghost.textContent = round.pinnedGreens[c];
            tile.appendChild(ghost);
            tile.classList.add("hint-pinned");
          }
          if (c === round.currentInput.length) {
            tile.classList.add("active-cursor");
          }
        } else if (r > round.currentRow && round.pinnedGreens[c]) {
          const ghost = document.createElement("span");
          ghost.className = "hint-ghost";
          ghost.textContent = round.pinnedGreens[c];
          tile.appendChild(ghost);
          tile.classList.add("hint-pinned");
        }

        rowEl.appendChild(tile);
      }
      grid.appendChild(rowEl);
    }
  }

  function renderKeyboard() {
    const kb = document.getElementById("keyboard-3d");
    kb.innerHTML = "";
    const layout = round.lang === "tr" ? KEYBOARD_TR : KEYBOARD_EN;

    layout.forEach((rowKeys) => {
      const rEl = document.createElement("div");
      rEl.className = "kb-row";

      rowKeys.forEach((key) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "key-3d";
        btn.dataset.key = key;

        if (key === "ENTER") {
          btn.textContent = "TAHMİN ⏎";
          btn.classList.add("wide-key");
        } else if (key === "BACK") {
          btn.textContent = "⌫ SİL";
          btn.classList.add("wide-key");
        } else {
          btn.textContent = key;
          const st = round.keyStates[key];
          if (st) btn.classList.add(`key-${st}`);
        }

        btn.addEventListener("click", () => handleKeyInput(key));
        rEl.appendChild(btn);
      });

      kb.appendChild(rEl);
    });
  }

  function handleKeyInput(rawKey) {
    if (round.status !== "playing") return;
    if (isAnyModalOpen()) return;

    const wordLen = round.targetChars.length;

    if (rawKey === "BACK") {
      if (round.currentInput.length > 0) {
        round.currentInput.pop();
        SoundFX.backspace();
        renderBoard();
      }
      return;
    }

    if (rawKey === "ENTER") {
      // Auto-fill trailing or empty slots ONLY if user didn't type enough? Better: if user left pinned green at current position?
      // Let's require full length, or if remaining positions are all pinned greens, fill them!
      while (
        round.currentInput.length < wordLen &&
        round.pinnedGreens[round.currentInput.length]
      ) {
        round.currentInput.push(round.pinnedGreens[round.currentInput.length]);
      }

      if (round.currentInput.length < wordLen) {
        SoundFX.error();
        shakeCurrentRow();
        showToast(`⚠️ Lütfen ${wordLen} harfin tamamını gir!`);
        return;
      }
      submitCurrentGuess();
      return;
    }

    const ch = toLocaleUpper(rawKey, round.lang);
    if (!isValidLetter(ch, round.lang)) return;

    if (round.currentInput.length < wordLen) {
      const idx = round.currentInput.length;
      round.currentInput.push(ch);
      SoundFX.keyPress();
      renderBoard();
      const tile = document.getElementById(`tile-${round.currentRow}-${idx}`);
      if (tile) tile.classList.add("pop-in");
    }
  }

  // Exact Wordle Green / Yellow / Gray Evaluation
  function evaluateGuess(guessChars, targetChars) {
    const len = targetChars.length;
    const states = new Array(len).fill("absent");
    const remainingCounts = {};

    // Pass 1: Green ('correct')
    for (let i = 0; i < len; i++) {
      if (guessChars[i] === targetChars[i]) {
        states[i] = "correct";
      } else {
        const t = targetChars[i];
        remainingCounts[t] = (remainingCounts[t] || 0) + 1;
      }
    }

    // Pass 2: Yellow ('present')
    for (let i = 0; i < len; i++) {
      if (states[i] === "correct") continue;
      const g = guessChars[i];
      if (remainingCounts[g] > 0) {
        states[i] = "present";
        remainingCounts[g]--;
      }
    }

    return states;
  }

  function updateKeyPriority(ch, newState) {
    const priority = { absent: 1, present: 2, correct: 3 };
    const oldState = round.keyStates[ch];
    if (!oldState || priority[newState] > priority[oldState]) {
      round.keyStates[ch] = newState;
    }
  }

  function submitCurrentGuess() {
    round.status = "animating";
    const rowIdx = round.currentRow;
    const guessChars = [...round.currentInput];
    const states = evaluateGuess(guessChars, round.targetChars);

    round.guesses.push({ chars: guessChars, states });

    // Record newly discovered green positions as helpful guides
    states.forEach((st, idx) => {
      if (st === "correct") {
        round.pinnedGreens[idx] = round.targetChars[idx];
      }
      updateKeyPriority(guessChars[idx], st);
    });

    // Sequential 3D Cube Flip Animation
    const flipStepMs = 155;
    guessChars.forEach((ch, idx) => {
      setTimeout(() => {
        const tile = document.getElementById(`tile-${rowIdx}-${idx}`);
        if (tile) {
          tile.textContent = ch;
          tile.classList.remove("filled", "active-cursor", "hint-pinned");
          tile.classList.add("flip-reveal");
          SoundFX.flip(idx);
          setTimeout(() => {
            tile.classList.add(`state-${states[idx]}`);
            SoundFX.tileResult(states[idx], 0);
          }, 230);
        }
      }, idx * flipStepMs);
    });

    const totalAnimTime = guessChars.length * flipStepMs + 340;
    setTimeout(() => {
      renderKeyboard();
      const isWin = states.every((s) => s === "correct");

      if (isWin) {
        handleWin(rowIdx);
      } else {
        round.currentRow++;
        round.currentInput = [];
        const remainingLives = round.maxRows - round.currentRow;
        SoundFX.balloonPop();
        Scene3D.setLives(remainingLives, round.maxRows);
        updateLivesUI();

        if (remainingLives <= 0) {
          handleLose();
        } else {
          round.status = "playing";
          renderBoard();
          updateShopButtons();
          renderQuickAbilities();

          const greenCount = states.filter((s) => s === "correct").length;
          const yellowCount = states.filter((s) => s === "present").length;
          if (remainingLives === 1) {
            setBotSpeech(
              `😱 Son <strong>1 balonum</strong> kaldı! İstersen altınla ipucu al veya açık bir yeteneğini kullan!`
            );
          } else {
            setBotSpeech(
              `Bu tahminde <strong>${greenCount} yeşil</strong> ve <strong>${yellowCount} sarı</strong> küp yakaladın! Kalan hak: ${remainingLives}.`
            );
          }
        }
      }
    }, totalAnimTime);
  }

  function handleWin(solvedRowIndex) {
    round.status = "won";
    SoundFX.win();
    Scene3D.triggerWin();

    // Bounce winning row cubes
    round.targetChars.forEach((_, idx) => {
      const tile = document.getElementById(`tile-${solvedRowIndex}-${idx}`);
      if (tile) {
        setTimeout(() => tile.classList.add("win-jump"), idx * 70);
      }
    });

    const attemptsUsed = solvedRowIndex + 1;
    const remainingLives = round.maxRows - attemptsUsed;
    const lvlMult = LEVEL_SCORE_MULT[round.entry.level] || 1.2;
    const polyMult = hasAbility("polyglot_crown") ? 1.5 : 1.0;

    profile.roundsPlayed++;
    profile.roundsWon++;
    profile.streak++;
    if (profile.streak > profile.bestStreak) profile.bestStreak = profile.streak;

    const streakBonus = Math.min(profile.streak * 15, 120);
    const earnedScore = Math.round(((100 + remainingLives * 35) * lvlMult + streakBonus) * polyMult);

    let earnedCoins = Math.round((18 + remainingLives * 6) * lvlMult);
    if (hasAbility("gold_magnet")) {
      earnedCoins = Math.round(earnedCoins * 1.35);
    }

    const earnedXP = Math.round(35 + remainingLives * 8 + (lvlMult - 1) * 25);

    profile.score += earnedScore;
    profile.coins += earnedCoins;

    // Save word into Learned Words Dictionary!
    const wKey = `${round.entry.lang}:${round.entry.word}`;
    const prev = profile.learnedWords[wKey] || { count: 0 };
    profile.learnedWords[wKey] = {
      count: prev.count + 1,
      lastAt: Date.now()
    };

    // Check XP & Level Up!
    addXPAndCheckLevelUp(earnedXP);
    saveProfile();
    updateHUD();

    setBotSpeech(`🎉 Yaşasın! Balonlarım kurtuldu ve <strong>${round.entry.word}</strong> kelimesini sözlüğüne ekledin!`);

    setTimeout(() => {
      openRoundResultModal(true, attemptsUsed, { earnedScore, earnedCoins, earnedXP });
    }, 680);
  }

  function handleLose() {
    round.status = "lost";
    SoundFX.lose();
    Scene3D.triggerLose();

    profile.roundsPlayed++;
    profile.streak = 0;

    // Consolation XP so students always progress!
    const consolationXP = 15;
    const consolationCoins = 5;
    profile.coins += consolationCoins;
    addXPAndCheckLevelUp(consolationXP);
    saveProfile();
    updateHUD();

    setBotSpeech(`💫 Balonlarım patladı ama üzülme! Doğru kelime <strong>${round.entry.word}</strong> idi. Şimdi öğrendin!`);

    setTimeout(() => {
      openRoundResultModal(false, round.maxRows, {
        earnedScore: 0,
        earnedCoins: consolationCoins,
        earnedXP: consolationXP
      });
    }, 650);
  }

  function addXPAndCheckLevelUp(amount) {
    profile.xp += amount;
    let unlockedLevel = null;

    while (profile.xp >= xpNeededForNext(profile.level)) {
      profile.xp -= xpNeededForNext(profile.level);
      profile.level++;
      profile.coins += 40; // Level up bonus coins
      unlockedLevel = profile.level;
    }

    if (unlockedLevel) {
      round.pendingLevelUp = unlockedLevel;
    }
  }

  // =========================================
  // PAID COIN HINTS (İPUCU DÜKKÂNI)
  // =========================================
  function buyRevealGreenLetter() {
    if (round.status !== "playing") return;
    const cost = getPrice("letter");
    if (profile.coins < cost) {
      SoundFX.error();
      showToast("🪙 Yeterli altının yok! Kelime çözerek altın kazanabilirsin.");
      return;
    }

    const unrevealedIndices = [];
    for (let i = 0; i < round.targetChars.length; i++) {
      if (!round.pinnedGreens[i]) unrevealedIndices.push(i);
    }

    if (unrevealedIndices.length === 0) {
      showToast("✅ Tüm harflerin yeşil yerleri zaten açık!");
      return;
    }

    profile.coins -= cost;
    saveProfile();
    revealGreenAtRandomIndex(unrevealedIndices);
    SoundFX.coin();
  }

  function revealGreenAtRandomIndex(unrevealedIndices) {
    const pickIdx = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
    const revealedChar = round.targetChars[pickIdx];
    round.pinnedGreens[pickIdx] = revealedChar;
    updateKeyPriority(revealedChar, "correct");

    // If user hasn't passed pickIdx in current typing, keep input clean; if already typed at pickIdx, update it
    if (round.currentInput.length > pickIdx) {
      round.currentInput[pickIdx] = revealedChar;
    } else if (round.currentInput.length === pickIdx) {
      round.currentInput.push(revealedChar);
    }

    Scene3D.celebrateRow();
    renderBoard();
    renderKeyboard();
    updateHUD();
    updateShopButtons();
    showToast(`🟩 ${pickIdx + 1}. kutudaki doğru harf açıldı: "${revealedChar}"!`);
  }

  function buyEliminateWrongKeys() {
    if (round.status !== "playing") return;
    const cost = getPrice("eliminate");
    if (profile.coins < cost) {
      SoundFX.error();
      showToast("🪙 Yeterli altının yok!");
      return;
    }

    const count = eliminateAbsentKeys(3);
    if (count === 0) {
      showToast("🧹 Elenecek başka yanlış harf kalmadı!");
      return;
    }

    profile.coins -= cost;
    saveProfile();
    SoundFX.coin();
    updateHUD();
    updateShopButtons();
    showToast(`🧹 Klavyeden ${count} yanlış harf elendi!`);
  }

  function eliminateAbsentKeys(howMany) {
    const layout = round.lang === "tr" ? KEYBOARD_TR : KEYBOARD_EN;
    const targetSet = new Set(round.targetChars);
    const candidates = [];

    layout.flat().forEach((k) => {
      if (k === "ENTER" || k === "BACK") return;
      if (!targetSet.has(k) && round.keyStates[k] !== "absent") {
        candidates.push(k);
      }
    });

    if (candidates.length === 0) return 0;
    // Shuffle
    candidates.sort(() => Math.random() - 0.5);
    const chosen = candidates.slice(0, howMany);
    chosen.forEach((k) => {
      round.keyStates[k] = "absent";
    });
    renderKeyboard();
    return chosen.length;
  }

  function buyExampleSentence() {
    if (round.status !== "playing") return;
    if (round.sentenceRevealed) {
      showToast("💬 Örnek cümle ipucu bu kelimede zaten açık!");
      return;
    }
    const cost = getPrice("sentence");
    if (profile.coins < cost) {
      SoundFX.error();
      showToast("🪙 Yeterli altının yok!");
      return;
    }

    profile.coins -= cost;
    round.sentenceRevealed = true;
    saveProfile();
    SoundFX.coin();
    updateClueCard();
    updateHUD();
    updateShopButtons();
    showToast("💬 Örnek cümle ve son harf ipucu açıldı!");
  }

  function buyExtraAttempt() {
    if (round.status !== "playing") return;
    if (round.maxRows >= 6) {
      showToast("🎈 Bu turda maksimum deneme balonuna ulaştın!");
      return;
    }
    const cost = getPrice("extra");
    if (profile.coins < cost) {
      SoundFX.error();
      showToast("🪙 Yeterli altının yok!");
      return;
    }

    profile.coins -= cost;
    round.maxRows++;
    round.extraRowUsed = true;
    saveProfile();
    SoundFX.coin();
    const remaining = round.maxRows - round.currentRow;
    Scene3D.setLives(remaining, round.maxRows);
    renderBoard();
    updateLivesUI();
    updateHUD();
    updateShopButtons();
    showToast("🎈 +1 Ekstra Deneme Hakkı ve yeni 3D Balon eklendi!");
  }

  // =========================================
  // LEVEL SPECIAL ABILITIES (ÖZEL YETENEKLER)
  // =========================================
  function triggerSpecialAbility(abilityId) {
    if (round.status !== "playing") return;
    if (!hasAbility(abilityId)) return;
    if (round.usedAbilities[abilityId]) {
      showToast("⏳ Bu yeteneği bu kelimede zaten kullandın!");
      return;
    }

    const vowelSet = round.lang === "tr" ? VOWELS_TR : VOWELS_EN;

    if (abilityId === "vowel_scan") {
      round.usedAbilities[abilityId] = true;
      const firstIsVowel = vowelSet.has(round.targetChars[0]);
      const vowelCount = round.targetChars.filter((c) => vowelSet.has(c)).length;
      SoundFX.ability();
      Scene3D.celebrateRow();
      const msg = `🔍 Fener Analizi: Kelime <strong>${firstIsVowel ? "SESLİ" : "SESSİZ"}</strong> harfle başlıyor ve toplam <strong>${vowelCount} sesli harf</strong> içeriyor!`;
      setBotSpeech(msg);
      showToast(`🔍 İlk harf: ${firstIsVowel ? "Sesli" : "Sessiz"} • Toplam ${vowelCount} sesli harf!`);
    } else if (abilityId === "radar_yellow") {
      const unknownTargets = round.targetChars.filter(
        (ch) => round.keyStates[ch] !== "correct" && round.keyStates[ch] !== "present"
      );
      if (unknownTargets.length === 0) {
        showToast("📡 Kelimedeki tüm harfler klavyede zaten biliniyor!");
        return;
      }
      round.usedAbilities[abilityId] = true;
      const pick = unknownTargets[Math.floor(Math.random() * unknownTargets.length)];
      updateKeyPriority(pick, "present");
      SoundFX.ability();
      Scene3D.celebrateRow();
      renderKeyboard();
      showToast(`📡 Radar Sezgisi: "${pick}" harfi bu kelimenin içinde var!`);
    } else if (abilityId === "shield_repair") {
      if (round.maxRows >= 6) {
        showToast("🛡️ Maksimum 6 deneme satırı zaten açık!");
        return;
      }
      round.usedAbilities[abilityId] = true;
      round.maxRows++;
      const rem = round.maxRows - round.currentRow;
      SoundFX.ability();
      Scene3D.setLives(rem, round.maxRows);
      renderBoard();
      updateLivesUI();
      updateShopButtons();
      showToast("🛡️ Kalkan Tamircisi: Ücretsiz +1 Deneme Hakkı eklendi!");
    } else if (abilityId === "laser_clean") {
      const removed = eliminateAbsentKeys(4);
      if (removed === 0) {
        showToast("⚡ Elenecek yanlış harf kalmadı!");
        return;
      }
      round.usedAbilities[abilityId] = true;
      SoundFX.ability();
      Scene3D.celebrateRow();
      showToast(`⚡ Lazer Tarayıcı: ${removed} yanlış harf ücretsiz silindi!`);
    } else if (abilityId === "crystal_green") {
      const unrevealed = [];
      for (let i = 0; i < round.targetChars.length; i++) {
        if (!round.pinnedGreens[i]) unrevealed.push(i);
      }
      if (unrevealed.length === 0) {
        showToast("💎 Tüm yeşil harfler zaten açık!");
        return;
      }
      round.usedAbilities[abilityId] = true;
      SoundFX.ability();
      revealGreenAtRandomIndex(unrevealed);
    }

    renderQuickAbilities();
  }

  function renderQuickAbilities() {
    const container = document.getElementById("active-abilities-list");
    container.innerHTML = "";

    SPECIAL_ABILITIES.forEach((ab) => {
      const unlocked = profile.level >= ab.unlockLevel;
      if (!unlocked && ab.unlockLevel > profile.level + 1) return; // Show unlocked + very next locked teaser

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ability-use-btn";

      const isUsed = !!round.usedAbilities[ab.id];
      const isPassive = ab.type === "passive";

      if (!unlocked || isUsed || isPassive) {
        btn.disabled = true;
      }

      let statusLabel = "KULLAN";
      if (!unlocked) statusLabel = `Lv.${ab.unlockLevel} 🔒`;
      else if (isPassive) statusLabel = "AKTİF PASİF";
      else if (isUsed) statusLabel = "KULLANILDI";

      btn.innerHTML = `
        <div class="ability-icon-badge">${ab.icon}</div>
        <div class="ability-btn-meta">
          <strong>${ab.name}</strong>
          <small>${ab.shortDesc}</small>
        </div>
        <span class="ability-status-tag">${statusLabel}</span>
      `;

      if (unlocked && !isPassive) {
        btn.addEventListener("click", () => triggerSpecialAbility(ab.id));
      }
      container.appendChild(btn);
    });
  }

  // =========================================
  // HUD, PROGRESS BARS & MODALS
  // =========================================
  function updateHUD() {
    const needXP = xpNeededForNext(profile.level);
    const pct = Math.min(100, Math.round((profile.xp / needXP) * 100));
    const rankTitle = RANK_TITLES[Math.min(profile.level - 1, RANK_TITLES.length - 1)];

    document.getElementById("hud-player-level").textContent = profile.level;
    document.getElementById("hud-rank-title").textContent = rankTitle;
    document.getElementById("hud-xp-text").textContent = `${profile.xp} / ${needXP} XP`;
    document.getElementById("hud-xp-fill").style.width = `${pct}%`;

    document.getElementById("hud-coins").textContent = profile.coins;
    document.getElementById("shop-coins").textContent = profile.coins;
    document.getElementById("hud-score").textContent = profile.score;
    document.getElementById("hud-streak").textContent = `🔥${profile.streak}`;

    const learnedCount = Object.keys(profile.learnedWords).length;
    document.getElementById("learned-count-badge").textContent = learnedCount;

    renderCEFRMasteryBars();
  }

  function renderCEFRMasteryBars() {
    const totalDB = window.WORD_DATABASE.length;
    const learnedKeys = Object.keys(profile.learnedWords);
    const overallPct = Math.round((learnedKeys.length / totalDB) * 100);
    document.getElementById("mastery-percent").textContent = `%${overallPct}`;

    const levels = ["A1", "A2", "B1", "B2", "C1"];
    const barsEl = document.getElementById("cefr-mini-bars");
    barsEl.innerHTML = "";

    levels.forEach((lvl) => {
      const wordsInLvl = window.WORD_DATABASE.filter((w) => w.level === lvl);
      const solvedInLvl = wordsInLvl.filter((w) => profile.learnedWords[`${w.lang}:${w.word}`]);
      const p = wordsInLvl.length ? Math.round((solvedInLvl.length / wordsInLvl.length) * 100) : 0;

      const row = document.createElement("div");
      row.className = "cefr-bar-row";
      row.innerHTML = `
        <strong>${lvl}</strong>
        <div class="cefr-track"><div class="cefr-fill" style="width:${p}%"></div></div>
        <span>${solvedInLvl.length}/${wordsInLvl.length}</span>
      `;
      barsEl.appendChild(row);
    });

    const nextAb = SPECIAL_ABILITIES.find((a) => a.unlockLevel > profile.level);
    const banner = document.getElementById("next-unlock-banner");
    if (nextAb) {
      banner.innerHTML = `🔓 <strong>Seviye ${nextAb.unlockLevel} Ödülü:</strong> ${nextAb.icon} <em>${nextAb.name}</em> yeteneği açılacak!`;
    } else {
      banner.innerHTML = `👑 <strong>Tüm Özel Yetenekler Açıldı!</strong> Sen gerçek bir Poliglot Ustasısın!`;
    }
  }

  function updateShopButtons() {
    document.getElementById("price-letter").textContent = `🪙 ${getPrice("letter")}`;
    document.getElementById("price-eliminate").textContent = `🪙 ${getPrice("eliminate")}`;
    document.getElementById("price-sentence").textContent = `🪙 ${getPrice("sentence")}`;
    document.getElementById("price-extra").textContent = `🪙 ${getPrice("extra")}`;

    document.getElementById("hint-example-sentence").disabled = round.sentenceRevealed;
    document.getElementById("hint-extra-attempt").disabled = round.maxRows >= 6;
  }

  function updateLivesUI() {
    const rem = Math.max(0, round.maxRows - round.currentRow);
    const pill = document.getElementById("lives-indicator");
    pill.textContent = `🎈 ${rem} / ${round.maxRows} Hak`;
    pill.classList.toggle("danger", rem <= 2);
  }

  function setBotSpeech(html) {
    document.getElementById("bot-speech").innerHTML = html;
  }

  function shakeCurrentRow() {
    const rowEl = document.getElementById(`cube-row-${round.currentRow}`);
    if (!rowEl) return;
    rowEl.classList.remove("shake-3d");
    void rowEl.offsetWidth;
    rowEl.classList.add("shake-3d");
  }

  function showToast(message) {
    const cont = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast-msg";
    el.textContent = message;
    cont.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 2700);
  }

  // Round Result Modal
  function openRoundResultModal(won, attempts, rewards) {
    const e = round.entry;
    document.getElementById("result-banner-icon").textContent = won ? "🎉" : "💡";
    document.getElementById("result-title").textContent = won
      ? "Muhteşem! Kelimeyi Çözdün!"
      : "Deneme Hakkın Bitti!";
    document.getElementById("result-subtitle").textContent = won
      ? `${attempts}. denemede doğru buldun ve sözlüğüne ekledin!`
      : `Doğru kelime aşağıda — anlamını inceleyip bir sonrakinde şansını dene!`;

    document.getElementById("res-word-badge").textContent = `${e.lang.toUpperCase()} • ${e.level} • ${e.category}`;
    document.getElementById("res-word-text").textContent = e.word;
    document.getElementById("res-word-translation").textContent =
      e.lang === "en" ? `🇹🇷 Türkçe Karşılığı: ${e.translation}` : `🇬🇧 İngilizce Karşılığı: ${e.translation}`;
    document.getElementById("res-word-definition").textContent = e.definition;
    document.getElementById("res-word-example").textContent =
      "Örnek: " + e.example.replace("___", e.word);

    document.getElementById("rew-score").textContent = rewards.earnedScore;
    document.getElementById("rew-coins").textContent = rewards.earnedCoins;
    document.getElementById("rew-xp").textContent = rewards.earnedXP;

    document.getElementById("round-modal").classList.remove("hidden");
  }

  function checkAndShowLevelUpModal() {
    if (!round.pendingLevelUp) return false;
    const newLvl = round.pendingLevelUp;
    round.pendingLevelUp = null;

    const perk =
      SPECIAL_ABILITIES.find((a) => a.unlockLevel === newLvl) ||
      SPECIAL_ABILITIES[SPECIAL_ABILITIES.length - 1];

    document.getElementById("levelup-heading").textContent = `Seviye ${newLvl} Oldun!`;
    document.getElementById("levelup-perk-icon").textContent = perk.icon;
    document.getElementById("levelup-perk-name").textContent =
      newLvl <= SPECIAL_ABILITIES.length
        ? `${perk.name} Açıldı!`
        : `Ustalık Seviyesi ${newLvl} Ödülü!`;
    document.getElementById("levelup-perk-desc").textContent = perk.fullDesc;

    SoundFX.levelUp();
    document.getElementById("levelup-modal").classList.remove("hidden");
    return true;
  }

  // =========================================
  // DICTIONARY & FLASHCARDS MODAL
  // =========================================
  function openDictionaryModal() {
    renderDictionaryContent();
    document.getElementById("dictionary-modal").classList.remove("hidden");
  }

  function getFilteredWords(onlyLearned) {
    const langF = document.getElementById("dict-lang-filter").value;
    const lvlF = document.getElementById("dict-level-filter").value;
    const query = document.getElementById("dict-search").value.trim().toLowerCase();

    return window.WORD_DATABASE.filter((w) => {
      const isLearned = !!profile.learnedWords[`${w.lang}:${w.word}`];
      if (onlyLearned && !isLearned) return false;
      if (langF !== "all" && w.lang !== langF) return false;
      if (lvlF !== "all" && w.level !== lvlF) return false;
      if (query) {
        const hay = `${w.word} ${w.translation} ${w.definition} ${w.category}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function renderDictionaryContent() {
    const learnedTotal = Object.keys(profile.learnedWords).length;
    document.getElementById("tab-learned-count").textContent = learnedTotal;
    document.getElementById("tab-all-count").textContent = window.WORD_DATABASE.length;

    const listEl = document.getElementById("dict-list-container");
    const fcView = document.getElementById("flashcard-study-view");

    if (activeDictTab === "flashcard") {
      listEl.classList.add("hidden");
      fcView.classList.remove("hidden");
      const learnedItems = getFilteredWords(true);
      flashcardList = learnedItems.length > 0 ? learnedItems : getFilteredWords(false);
      if (flashcardIdx >= flashcardList.length) flashcardIdx = 0;
      renderFlashcard();
      return;
    }

    fcView.classList.add("hidden");
    listEl.classList.remove("hidden");
    listEl.innerHTML = "";

    const items = getFilteredWords(activeDictTab === "learned");

    if (items.length === 0) {
      listEl.innerHTML = `
        <div class="dict-item-card" style="grid-column: 1 / -1; text-align:center; padding: 26px;">
          <strong class="dict-word-title">Henüz burada kelime yok 🌱</strong>
          <p class="dict-def">Oyun oynayıp kelimeleri çözdükçe öğrendiğin kelimeler burada birikecek! Dilersen üstten "Tüm Kelime Bankası" sekmesine geçerek tüm terimleri inceleyebilirsin.</p>
        </div>
      `;
      return;
    }

    items.forEach((w) => {
      const learnedInfo = profile.learnedWords[`${w.lang}:${w.word}`];
      const card = document.createElement("div");
      card.className = "dict-item-card" + (learnedInfo ? " mastered" : "");

      card.innerHTML = `
        <div class="dict-card-head">
          <span class="cefr-badge">${w.lang === "tr" ? "🇹🇷 TR" : "🇬🇧 EN"} • ${w.level}</span>
          <button class="speak-btn" data-speak="${w.word}" data-slang="${w.lang}">🔊 Dinle</button>
        </div>
        <div class="dict-word-title">${w.word} ${learnedInfo ? "✅" : ""}</div>
        <div class="dict-trans">${w.translation} • <small>${w.category}</small></div>
        <p class="dict-def">${w.definition}</p>
      `;

      card.querySelector(".speak-btn").addEventListener("click", () => {
        SoundFX.speak(w.word, w.lang);
      });

      listEl.appendChild(card);
    });
  }

  function renderFlashcard() {
    const inner = document.getElementById("flashcard-3d-inner");
    inner.classList.remove("flipped");

    if (flashcardList.length === 0) return;
    const item = flashcardList[flashcardIdx];
    document.getElementById("fc-badge").textContent = `${item.lang.toUpperCase()} • ${item.level} • ${item.category}`;
    document.getElementById("fc-word").textContent = item.word;
    document.getElementById("fc-translation").textContent = item.translation;
    document.getElementById("fc-definition").textContent = item.definition;
    document.getElementById("fc-example").textContent = item.example.replace("___", item.word);
    document.getElementById("fc-counter").textContent = `${flashcardIdx + 1} / ${flashcardList.length}`;
  }

  // =========================================
  // ABILITIES TREE MODAL
  // =========================================
  function openAbilitiesModal() {
    const grid = document.getElementById("abilities-tree-grid");
    grid.innerHTML = "";

    SPECIAL_ABILITIES.forEach((ab) => {
      const unlocked = profile.level >= ab.unlockLevel;
      const card = document.createElement("div");
      card.className = `perk-tree-card ${unlocked ? "unlocked" : "locked"}`;
      card.innerHTML = `
        <div class="dict-card-head">
          <span class="cefr-badge">Seviye ${ab.unlockLevel}</span>
          <span>${unlocked ? "✅ AÇIK" : "🔒 KİLİTLİ"}</span>
        </div>
        <div style="font-size:1.9rem">${ab.icon}</div>
        <strong class="dict-word-title">${ab.name}</strong>
        <p class="dict-def">${ab.fullDesc}</p>
      `;
      grid.appendChild(card);
    });

    document.getElementById("abilities-modal").classList.remove("hidden");
  }

  // =========================================
  // SCOREBOARD & LEADERBOARD MODAL
  // =========================================
  function openScoreboardModal() {
    document.getElementById("student-name-input").value = profile.studentName;
    document.getElementById("stat-total-score").textContent = profile.score;
    document.getElementById("stat-words-won").textContent = Object.keys(profile.learnedWords).length;
    const rate = profile.roundsPlayed > 0
      ? Math.round((profile.roundsWon / profile.roundsPlayed) * 100)
      : 0;
    document.getElementById("stat-win-rate").textContent = `%${rate}`;
    document.getElementById("stat-best-streak").textContent = profile.bestStreak;

    const entries = [
      ...RIVAL_STUDENTS.map((r) => ({ ...r, isMe: false })),
      {
        name: `${profile.studentName} (Sen)`,
        score: profile.score,
        words: Object.keys(profile.learnedWords).length,
        badge: `⭐ Lv.${profile.level}`,
        isMe: true
      }
    ].sort((a, b) => b.score - a.score);

    // 3D Podium (2nd, 1st, 3rd visual arrangement)
    const podiumEl = document.getElementById("podium-3d-row");
    const first = entries[0];
    const second = entries[1];
    const third = entries[2];

    podiumEl.innerHTML = `
      <div class="podium-pillar podium-2">
        <div>🥈 2.</div>
        <div>${second.name}</div>
        <div>${second.score} P</div>
      </div>
      <div class="podium-pillar podium-1">
        <div>👑 1.</div>
        <div>${first.name}</div>
        <div>${first.score} P</div>
      </div>
      <div class="podium-pillar podium-3">
        <div>🥉 3.</div>
        <div>${third.name}</div>
        <div>${third.score} P</div>
      </div>
    `;

    const listEl = document.getElementById("leaderboard-list");
    listEl.innerHTML = "";
    entries.forEach((ent, i) => {
      const row = document.createElement("div");
      row.className = "lb-row" + (ent.isMe ? " me" : "");
      row.innerHTML = `
        <strong>#${i + 1}</strong>
        <span>${ent.name} <small style="color:#94a3b8">(${ent.badge})</small></span>
        <span>📚 ${ent.words} kelime</span>
        <strong style="color:#fde047">${ent.score} Puan</strong>
      `;
      listEl.appendChild(row);
    });

    document.getElementById("scoreboard-modal").classList.remove("hidden");
  }

  function isAnyModalOpen() {
    return Array.from(document.querySelectorAll(".modal-backdrop")).some(
      (m) => !m.classList.contains("hidden")
    );
  }

  // =========================================
  // EVENT BINDINGS & INIT
  // =========================================
  function bindEvents() {
    // Physical Keyboard Listener
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)) return;

      if (e.key === "Enter") {
        // If round modal is open, Enter starts next word!
        const rModal = document.getElementById("round-modal");
        if (!rModal.classList.contains("hidden")) {
          e.preventDefault();
          document.getElementById("btn-next-round").click();
          return;
        }
        e.preventDefault();
        handleKeyInput("ENTER");
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleKeyInput("BACK");
      } else if (e.key.length === 1) {
        handleKeyInput(e.key);
      }
    });

    // Language Switcher
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".lang-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        round.lang = btn.dataset.lang;
        SoundFX.click();
        startNewRound();
      });
    });

    // CEFR Level & Free Mode Switcher
    document.querySelectorAll(".lvl-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll(".lvl-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        round.selectedMode = pill.dataset.level;
        SoundFX.click();
        startNewRound();
      });
    });

    // New Word button
    document.getElementById("btn-new-word").addEventListener("click", () => {
      SoundFX.click();
      startNewRound();
    });

    // Coin Shop Hints
    document.getElementById("hint-reveal-letter").addEventListener("click", buyRevealGreenLetter);
    document.getElementById("hint-eliminate-keys").addEventListener("click", buyEliminateWrongKeys);
    document.getElementById("hint-example-sentence").addEventListener("click", buyExampleSentence);
    document.getElementById("hint-extra-attempt").addEventListener("click", buyExtraAttempt);

    // Top Navigation Modals
    document.getElementById("btn-dictionary").addEventListener("click", () => {
      SoundFX.click();
      openDictionaryModal();
    });
    document.getElementById("btn-abilities").addEventListener("click", () => {
      SoundFX.click();
      openAbilitiesModal();
    });
    document.getElementById("open-abilities-chip").addEventListener("click", () => {
      SoundFX.click();
      openAbilitiesModal();
    });
    document.getElementById("btn-see-all-perks").addEventListener("click", () => {
      SoundFX.click();
      openAbilitiesModal();
    });
    document.getElementById("btn-scoreboard").addEventListener("click", () => {
      SoundFX.click();
      openScoreboardModal();
    });
    document.getElementById("btn-help").addEventListener("click", () => {
      SoundFX.click();
      document.getElementById("help-modal").classList.remove("hidden");
    });

    document.getElementById("btn-sound").addEventListener("click", (e) => {
      const on = SoundFX.toggle();
      e.currentTarget.textContent = on ? "🔊" : "🔇";
      showToast(on ? "🔊 Ses efektleri açıldı" : "🔇 Ses efektleri kapatıldı");
    });

    // Close Modal Buttons & Backdrop Click
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.close).classList.add("hidden");
      });
    });
    document.querySelectorAll(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd && bd.id !== "round-modal" && bd.id !== "levelup-modal") {
          bd.classList.add("hidden");
        }
      });
    });

    // Round Result Modal Actions
    document.getElementById("btn-speak-result").addEventListener("click", () => {
      if (round.entry) SoundFX.speak(round.entry.word, round.entry.lang);
    });

    document.getElementById("btn-next-round").addEventListener("click", () => {
      document.getElementById("round-modal").classList.add("hidden");
      if (!checkAndShowLevelUpModal()) {
        startNewRound();
      }
    });

    document.getElementById("btn-result-dict").addEventListener("click", () => {
      document.getElementById("round-modal").classList.add("hidden");
      openDictionaryModal();
    });

    document.getElementById("btn-close-levelup").addEventListener("click", () => {
      document.getElementById("levelup-modal").classList.add("hidden");
      startNewRound();
    });

    // Dictionary Filters & Flashcard Controls
    document.querySelectorAll(".dict-tab").forEach((t) => {
      t.addEventListener("click", () => {
        document.querySelectorAll(".dict-tab").forEach((x) => x.classList.remove("active"));
        t.classList.add("active");
        activeDictTab = t.dataset.dtab;
        renderDictionaryContent();
      });
    });

    ["dict-lang-filter", "dict-level-filter", "dict-search"].forEach((id) => {
      document.getElementById(id).addEventListener("input", renderDictionaryContent);
    });

    document.getElementById("flashcard-3d-wrap").addEventListener("click", () => {
      SoundFX.flip(1);
      document.getElementById("flashcard-3d-inner").classList.toggle("flipped");
    });

    document.getElementById("fc-prev").addEventListener("click", () => {
      if (!flashcardList.length) return;
      flashcardIdx = (flashcardIdx - 1 + flashcardList.length) % flashcardList.length;
      renderFlashcard();
    });
    document.getElementById("fc-next").addEventListener("click", () => {
      if (!flashcardList.length) return;
      flashcardIdx = (flashcardIdx + 1) % flashcardList.length;
      renderFlashcard();
    });
    document.getElementById("fc-speak").addEventListener("click", () => {
      if (!flashcardList.length) return;
      const item = flashcardList[flashcardIdx];
      SoundFX.speak(item.word, item.lang);
    });

    // Student Name Save
    document.getElementById("btn-save-name").addEventListener("click", () => {
      const val = document.getElementById("student-name-input").value.trim();
      if (val) {
        profile.studentName = val;
        saveProfile();
        openScoreboardModal();
        showToast(`👤 Hoş geldin, ${val}!`);
      }
    });

    // Restore active Lang & Level UI states
    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === round.lang);
    });
    document.querySelectorAll(".lvl-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.level === round.selectedMode);
    });
  }

  window.addEventListener("DOMContentLoaded", () => {
    Scene3D.init();
    bindEvents();
    startNewRound();
  });
})();
