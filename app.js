// ===== 게임 모드 =====
const gameModes = {
  full: { questions: 80, timeLimit: null },
  category: { questions: 10, timeLimit: null },
  speed: { questions: 20, timeLimit: 15 }
};

// ===== 점수 시스템 =====
class ScoreManager {
  calculateScore(isCorrect, timeSpent, consecutiveCorrect, hintUsed) {
    let score = 0;
    if (isCorrect) {
      score += 10;
      if (timeSpent < 10) score += 3;
      if (!hintUsed) score += 2;
      score += this.getConsecutiveBonus(consecutiveCorrect);
    }
    return score;
  }

  getConsecutiveBonus(streak) {
    if (streak < 2) return 0;
    return Math.min((streak - 1) * 2, 20);
  }
}
const scoreManager = new ScoreManager();

// ===== 게임 상태 =====
const state = {
  mode: null,
  category: null,
  difficulty: null,
  pendingMode: null,
  pendingCategory: null,
  pendingDifficulty: null,
  questions: [],      // 이번 게임에 사용할 문제 목록 (순서 고정, 진행 중 변하지 않음)
  currentIndex: 0,
  score: 0,
  correctCount: 0,
  answered: false,
  currentOptions: [], // 현재 문제의 화면 표시용 보기 [{text, isCorrect}]
  streak: 0,
  longestStreak: 0,
  hintsRemaining: 3,
  hintUsedThisQuestion: false,
  paused: false,
  timeLimit: null,    // 문제당 제한 시간(초). null이면 무제한
  timeRemaining: 0,   // 제한 시간 모드의 카운트다운
  elapsed: 0,         // 무제한 모드의 카운트업
  timerId: null,
  responseTimes: [],  // 문제별 소요 시간(초)
  categoryStats: {},  // { "한국사": { correct, total }, ... }
  lastResult: null    // 가장 최근 종료된 게임의 저장 기록 (공유 기능용)
};

// ===== DOM 참조 =====
const screens = {
  start: document.getElementById("start-screen"),
  mode: document.getElementById("mode-screen"),
  quiz: document.getElementById("quiz-screen"),
  result: document.getElementById("result-screen"),
  stats: document.getElementById("stats-screen")
};

const el = {
  startBtn: document.getElementById("start-btn"),
  statsBtn: document.getElementById("stats-btn"),
  modeList: document.querySelector(".mode-list"),
  categoryPicker: document.getElementById("category-picker"),
  difficultyPicker: document.getElementById("difficulty-picker"),
  startGameBtn: document.getElementById("start-game-btn"),
  nextBtn: document.getElementById("next-btn"),
  restartBtn: document.getElementById("restart-btn"),
  progressFill: document.getElementById("progress-fill"),
  questionCount: document.getElementById("question-count"),
  questionCategory: document.getElementById("question-category"),
  timerDisplay: document.getElementById("timer-display"),
  streakDisplay: document.getElementById("streak-display"),
  hintBtn: document.getElementById("hint-btn"),
  pauseBtn: document.getElementById("pause-btn"),
  resumeBtn: document.getElementById("resume-btn"),
  pauseOverlay: document.getElementById("pause-overlay"),
  questionText: document.getElementById("question-text"),
  options: document.getElementById("options"),
  feedback: document.getElementById("feedback"),
  resultScore: document.getElementById("result-score"),
  resultCorrect: document.getElementById("result-correct"),
  resultAccuracy: document.getElementById("result-accuracy"),
  resultStreak: document.getElementById("result-streak"),
  resultAvgTime: document.getElementById("result-avg-time"),
  resultCategoryStats: document.getElementById("result-category-stats"),
  shareBtn: document.getElementById("share-btn"),
  shareStatus: document.getElementById("share-status"),
  resultStatsBtn: document.getElementById("result-stats-btn"),
  themeToggleBtn: document.getElementById("theme-toggle-btn"),
  soundToggleBtn: document.getElementById("sound-toggle-btn"),
  statsBackBtn: document.getElementById("stats-back-btn"),
  statsPlayCount: document.getElementById("stats-play-count"),
  statsBestScore: document.getElementById("stats-best-score"),
  statsCategoryAccuracy: document.getElementById("stats-category-accuracy"),
  growthChart: document.getElementById("growth-chart"),
  leaderboardTabs: document.querySelector(".leaderboard-tabs"),
  leaderboardList: document.getElementById("leaderboard-list")
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ===== 다크모드 =====
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("quizTheme", theme);
  el.themeToggleBtn.setAttribute("aria-pressed", String(theme === "dark"));
}

// ===== 모드 선택 =====
function selectMode(mode) {
  state.pendingMode = mode;
  [...el.modeList.children].forEach(card => {
    const selected = card.dataset.mode === mode;
    card.classList.toggle("selected", selected);
    card.setAttribute("aria-pressed", String(selected));
  });

  if (mode === "category") {
    renderCategoryPicker();
    el.categoryPicker.hidden = false;
  } else {
    el.categoryPicker.hidden = true;
    state.pendingCategory = null;
  }

  el.difficultyPicker.hidden = false;
  updateStartButtonState();
}

function renderCategoryPicker() {
  el.categoryPicker.innerHTML = "";
  getAllCategories().forEach(category => {
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.textContent = category;
    chip.addEventListener("click", () => {
      state.pendingCategory = category;
      [...el.categoryPicker.children].forEach(c => c.classList.toggle("selected", c === chip));
      updateStartButtonState();
    });
    el.categoryPicker.appendChild(chip);
  });
}

function selectDifficulty(difficulty) {
  state.pendingDifficulty = difficulty || null;
  [...el.difficultyPicker.children].forEach(chip => {
    const selected = chip.dataset.difficulty === (difficulty || "");
    chip.classList.toggle("selected", selected);
    chip.setAttribute("aria-pressed", String(selected));
  });
}

function updateStartButtonState() {
  const ready = state.pendingMode === "category" ? !!state.pendingCategory : !!state.pendingMode;
  el.startGameBtn.hidden = !ready;
}

function confirmStart() {
  startGame(state.pendingMode, state.pendingCategory, state.pendingDifficulty);
}

// ===== 게임 초기화 =====
function startGame(mode, category, difficulty) {
  const config = gameModes[mode];

  state.mode = mode;
  state.category = category || null;
  state.difficulty = difficulty || null;
  state.timeLimit = config.timeLimit;

  const applyDifficulty = pool =>
    state.difficulty ? pool.filter(q => q.difficulty === state.difficulty) : pool;

  if (mode === "full") {
    state.questions = shuffle(applyDifficulty(QUESTIONS));
  } else if (mode === "category") {
    state.questions = shuffle(applyDifficulty(getQuestionsByCategory(category)));
  } else {
    state.questions = shuffle(applyDifficulty(QUESTIONS)).slice(0, config.questions);
  }

  state.currentIndex = 0;
  state.score = 0;
  state.correctCount = 0;
  state.streak = 0;
  state.longestStreak = 0;
  state.hintsRemaining = 3;
  state.responseTimes = [];
  state.categoryStats = {};

  el.categoryPicker.hidden = true;
  el.difficultyPicker.hidden = true;
  el.startGameBtn.hidden = true;
  showScreen("quiz");
  loadQuestion();
}

// ===== 문제 로드 및 표시 =====
function loadQuestion() {
  state.answered = false;
  state.hintUsedThisQuestion = false;
  state.paused = false;
  el.nextBtn.disabled = true;
  el.feedback.classList.remove("show", "correct", "incorrect");
  el.feedback.textContent = "";
  el.pauseOverlay.hidden = true;
  el.pauseBtn.textContent = "일시정지";

  updateHintUI();
  updateStreakUI();

  const q = state.questions[state.currentIndex];

  el.questionCount.textContent = `${state.currentIndex + 1} / ${state.questions.length}`;
  el.questionCategory.textContent = q.category;
  el.questionText.textContent = q.question;
  el.progressFill.style.width = `${(state.currentIndex / state.questions.length) * 100}%`;

  const optionObjs = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctAnswer
  }));
  state.currentOptions = shuffle(optionObjs);

  el.options.innerHTML = "";
  state.currentOptions.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.textContent = opt.text;
    btn.addEventListener("click", () => handleAnswer(opt, btn));
    el.options.appendChild(btn);
  });

  startTimer();
}

// ===== 타이머 =====
function startTimer() {
  stopTimer();

  if (state.timeLimit) {
    state.timeRemaining = state.timeLimit;
    updateTimerDisplay();
    state.timerId = setInterval(() => {
      state.timeRemaining -= 1;
      updateTimerDisplay();
      if (state.timeRemaining <= 0) {
        stopTimer();
        handleTimeout();
      }
    }, 1000);
  } else {
    state.elapsed = 0;
    updateTimerDisplay();
    state.timerId = setInterval(() => {
      state.elapsed += 1;
      updateTimerDisplay();
    }, 1000);
  }
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function updateTimerDisplay() {
  if (state.timeLimit) {
    el.timerDisplay.textContent = `남은 시간 ${state.timeRemaining}초`;
    el.timerDisplay.classList.toggle("urgent", state.timeRemaining <= 5);
  } else {
    el.timerDisplay.textContent = `경과 시간 ${state.elapsed}초`;
    el.timerDisplay.classList.remove("urgent");
  }
}

function getTimeSpent() {
  return state.timeLimit ? state.timeLimit - state.timeRemaining : state.elapsed;
}

function togglePause() {
  if (state.answered) return;
  state.paused = !state.paused;

  if (state.paused) {
    stopTimer();
    el.pauseOverlay.hidden = false;
    el.pauseBtn.textContent = "재개";
  } else {
    resumeTimer();
    el.pauseOverlay.hidden = true;
    el.pauseBtn.textContent = "일시정지";
  }
}

function resumeTimer() {
  if (state.timeLimit) {
    state.timerId = setInterval(() => {
      state.timeRemaining -= 1;
      updateTimerDisplay();
      if (state.timeRemaining <= 0) {
        stopTimer();
        handleTimeout();
      }
    }, 1000);
  } else {
    state.timerId = setInterval(() => {
      state.elapsed += 1;
      updateTimerDisplay();
    }, 1000);
  }
}

// ===== 힌트 =====
function useHint() {
  if (state.answered || state.paused) return;
  if (state.hintsRemaining <= 0 || state.hintUsedThisQuestion) return;

  const wrongButtons = [...el.options.children].filter(
    (btn, i) => !state.currentOptions[i].isCorrect && !btn.classList.contains("eliminated")
  );
  shuffle(wrongButtons)
    .slice(0, 2)
    .forEach(btn => {
      btn.classList.add("eliminated");
      btn.disabled = true;
    });

  state.hintsRemaining -= 1;
  state.hintUsedThisQuestion = true;
  updateHintUI();
}

function updateHintUI() {
  el.hintBtn.textContent = `힌트 (${state.hintsRemaining})`;
  el.hintBtn.disabled = state.hintsRemaining <= 0 || state.hintUsedThisQuestion;
}

function updateStreakUI() {
  if (state.streak >= 2) {
    el.streakDisplay.hidden = false;
    el.streakDisplay.textContent = `${state.streak}연속 정답`;
  } else {
    el.streakDisplay.hidden = true;
  }
}

// ===== 답변 처리 =====
function handleAnswer(selectedOption, selectedBtn) {
  if (state.answered || state.paused) return;
  state.answered = true;
  stopTimer();

  const q = state.questions[state.currentIndex];
  const isCorrect = selectedOption.isCorrect;
  isCorrect ? soundManager.playCorrect() : soundManager.playIncorrect();

  recordAnswer(q, isCorrect);

  [...el.options.children].forEach((btn, i) => {
    btn.disabled = true;
    if (state.currentOptions[i].isCorrect) {
      btn.classList.add("correct");
    } else if (btn === selectedBtn) {
      btn.classList.add("incorrect");
    }
  });

  el.hintBtn.disabled = true;
  showFeedback(isCorrect, q.explanation, false);
  el.nextBtn.disabled = false;
}

// ===== 시간 초과 처리 =====
function handleTimeout() {
  if (state.answered) return;
  state.answered = true;

  const q = state.questions[state.currentIndex];
  soundManager.playIncorrect();

  recordAnswer(q, false);

  [...el.options.children].forEach((btn, i) => {
    btn.disabled = true;
    if (state.currentOptions[i].isCorrect) {
      btn.classList.add("correct");
    }
  });

  el.hintBtn.disabled = true;
  showFeedback(false, q.explanation, true);
  el.nextBtn.disabled = false;
}

// ===== 정답 기록 (점수/스트릭/카테고리 통계 공통 처리) =====
function recordAnswer(question, isCorrect) {
  const timeSpent = getTimeSpent();

  if (isCorrect) {
    state.streak += 1;
    state.longestStreak = Math.max(state.longestStreak, state.streak);
    state.correctCount += 1;
  } else {
    state.streak = 0;
  }

  state.score += scoreManager.calculateScore(isCorrect, timeSpent, state.streak, state.hintUsedThisQuestion);
  state.responseTimes.push(timeSpent);

  if (!state.categoryStats[question.category]) {
    state.categoryStats[question.category] = { correct: 0, total: 0 };
  }
  state.categoryStats[question.category].total += 1;
  if (isCorrect) state.categoryStats[question.category].correct += 1;

  updateStreakUI();
}

// ===== 정답/오답 피드백 =====
function showFeedback(isCorrect, explanation, timedOut) {
  if (timedOut) {
    el.feedback.textContent = `시간 초과! ${explanation}`;
  } else {
    el.feedback.textContent = isCorrect
      ? `정답입니다! ${explanation}`
      : `오답입니다. ${explanation}`;
  }
  el.feedback.classList.add("show", isCorrect ? "correct" : "incorrect");
}

// ===== 다음 문제로 이동 =====
function nextQuestion() {
  if (!state.answered) return;

  state.currentIndex += 1;
  if (state.currentIndex >= state.questions.length) {
    endGame();
  } else {
    loadQuestion();
  }
}

// ===== 게임 종료 처리 =====
function endGame() {
  stopTimer();
  el.progressFill.style.width = "100%";
  el.resultScore.textContent = state.score;
  el.resultCorrect.textContent = `${state.correctCount} / ${state.questions.length}`;

  const accuracy = Math.round((state.correctCount / state.questions.length) * 100);
  el.resultAccuracy.textContent = `${accuracy}%`;
  el.resultStreak.textContent = state.longestStreak;

  const avgTime = state.responseTimes.length
    ? (state.responseTimes.reduce((a, b) => a + b, 0) / state.responseTimes.length).toFixed(1)
    : "0";
  el.resultAvgTime.textContent = `${avgTime}초`;

  el.resultCategoryStats.innerHTML = "";
  Object.entries(state.categoryStats).forEach(([category, stats]) => {
    const row = document.createElement("div");
    row.className = "result-category-row";
    row.innerHTML = `<span>${category}</span><span>${stats.correct} / ${stats.total}</span>`;
    el.resultCategoryStats.appendChild(row);
  });

  state.lastResult = {
    mode: state.mode,
    category: state.category,
    difficulty: state.difficulty,
    totalScore: state.score,
    correctAnswers: state.correctCount,
    totalQuestions: state.questions.length,
    accuracy,
    categoryStats: state.categoryStats,
    averageResponseTime: Number(avgTime),
    longestStreak: state.longestStreak
  };
  dataManager.saveGameResult(state.lastResult);

  el.shareStatus.textContent = "";
  soundManager.playComplete();
  showScreen("result");
}

// ===== 결과 공유 =====
function buildShareText() {
  const r = state.lastResult;
  if (!r) return "";
  const scopeLabel = r.category ? r.category : r.mode === "speed" ? "스피드 퀴즈" : "전체 도전";
  return [
    "🎯 지식 퀴즈 챌린지 결과",
    `${scopeLabel} | 점수 ${r.totalScore}점 | 정답 ${r.correctAnswers}/${r.totalQuestions} (${r.accuracy}%)`,
    `최장 콤보 ${r.longestStreak}연속 | 평균 응답 시간 ${r.averageResponseTime}초`
  ].join("\n");
}

function handleShare() {
  navigator.clipboard
    .writeText(buildShareText())
    .then(() => {
      el.shareStatus.textContent = "복사되었습니다!";
      setTimeout(() => {
        el.shareStatus.textContent = "";
      }, 2000);
    })
    .catch(() => {
      el.shareStatus.textContent = "복사에 실패했습니다";
    });
}

// ===== 통계 및 리더보드 화면 =====
function renderStatsScreen() {
  el.statsPlayCount.textContent = getPlayCount();
  el.statsBestScore.textContent = dataManager.getBestScore();

  el.statsCategoryAccuracy.innerHTML = "";
  const accuracyStats = getCategoryAccuracyStats();
  const categories = Object.keys(accuracyStats);
  if (categories.length === 0) {
    el.statsCategoryAccuracy.innerHTML = `<p class="empty-state">아직 플레이 기록이 없습니다</p>`;
  } else {
    categories.forEach(category => {
      const { correct, total } = accuracyStats[category];
      const pct = total ? Math.round((correct / total) * 100) : 0;
      const row = document.createElement("div");
      row.className = "result-category-row";
      row.innerHTML = `<span>${category}</span><span>${pct}% (${correct}/${total})</span>`;
      el.statsCategoryAccuracy.appendChild(row);
    });
  }

  const chartSvg = buildGrowthChartSVG(dataManager.getGameHistory());
  el.growthChart.innerHTML = chartSvg || `<p class="empty-state">아직 플레이 기록이 없습니다</p>`;

  const activeTab =
    el.leaderboardTabs.querySelector(".lb-tab.selected") || el.leaderboardTabs.querySelector(".lb-tab");
  renderLeaderboard(activeTab.dataset.window);
}

function renderLeaderboard(windowType) {
  const records = buildLeaderboard()[windowType] || [];

  el.leaderboardList.innerHTML = "";
  if (records.length === 0) {
    el.leaderboardList.innerHTML = `<p class="empty-state">기록이 없습니다</p>`;
    return;
  }

  records.forEach((record, index) => {
    const label = record.category ? record.category : record.mode === "speed" ? "스피드" : "전체";
    const date = new Date(record.timestamp).toLocaleDateString("ko-KR");
    const row = document.createElement("div");
    row.className = "leaderboard-row";
    row.innerHTML = `
      <span class="leaderboard-rank">${index + 1}</span>
      <span class="leaderboard-meta">${label} · ${date}</span>
      <span class="leaderboard-score">${record.totalScore}점</span>
    `;
    el.leaderboardList.appendChild(row);
  });
}

// ===== 초기 동기화 =====
el.themeToggleBtn.setAttribute("aria-pressed", String(document.documentElement.dataset.theme === "dark"));
el.soundToggleBtn.setAttribute("aria-pressed", String(soundManager.muted));

// ===== 이벤트 바인딩 =====
el.startBtn.addEventListener("click", () => showScreen("mode"));
el.statsBtn.addEventListener("click", () => {
  renderStatsScreen();
  showScreen("stats");
});
el.modeList.addEventListener("click", e => {
  const card = e.target.closest(".mode-card");
  if (card) selectMode(card.dataset.mode);
});
el.difficultyPicker.addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (chip) selectDifficulty(chip.dataset.difficulty);
});
el.startGameBtn.addEventListener("click", confirmStart);
el.nextBtn.addEventListener("click", nextQuestion);
el.restartBtn.addEventListener("click", () => showScreen("mode"));
el.hintBtn.addEventListener("click", useHint);
el.pauseBtn.addEventListener("click", togglePause);
el.resumeBtn.addEventListener("click", togglePause);
el.shareBtn.addEventListener("click", handleShare);
el.resultStatsBtn.addEventListener("click", () => {
  renderStatsScreen();
  showScreen("stats");
});
el.statsBackBtn.addEventListener("click", () => showScreen("start"));
el.leaderboardTabs.addEventListener("click", e => {
  const tab = e.target.closest(".lb-tab");
  if (!tab) return;
  [...el.leaderboardTabs.children].forEach(c => {
    const selected = c === tab;
    c.classList.toggle("selected", selected);
    c.setAttribute("aria-pressed", String(selected));
  });
  renderLeaderboard(tab.dataset.window);
});
el.themeToggleBtn.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});
el.soundToggleBtn.addEventListener("click", () => {
  const muted = soundManager.toggleMute();
  el.soundToggleBtn.setAttribute("aria-pressed", String(muted));
});
