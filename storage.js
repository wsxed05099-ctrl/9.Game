// 로컬 데이터 관리
class LocalDataManager {
  saveGameResult(result) {
    const history = this.getGameHistory();
    history.push({
      ...result,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem("gameHistory", JSON.stringify(history));
  }

  getGameHistory() {
    try {
      return JSON.parse(localStorage.getItem("gameHistory")) || [];
    } catch {
      return [];
    }
  }

  getBestScore() {
    const scores = this.getGameHistory().map(h => h.totalScore);
    return scores.length ? Math.max(...scores) : 0;
  }

  getBestScoreByCategory(category) {
    const scores = this.getGameHistory()
      .filter(h => h.category === category)
      .map(h => h.totalScore);
    return scores.length ? Math.max(...scores) : 0;
  }
}
const dataManager = new LocalDataManager();

// ===== 순위 시스템 =====
function withinWindow(record, windowType) {
  const ts = new Date(record.timestamp).getTime();
  if (windowType === "daily") {
    return new Date(record.timestamp).toDateString() === new Date().toDateString();
  }
  if (windowType === "weekly") {
    return Date.now() - ts <= 7 * 24 * 60 * 60 * 1000;
  }
  return true;
}

function topByScore(records, limit = 10) {
  return [...records].sort((a, b) => b.totalScore - a.totalScore).slice(0, limit);
}

function buildLeaderboard() {
  const history = dataManager.getGameHistory();
  const byCategory = {};
  getAllCategories().forEach(category => {
    byCategory[category] = topByScore(
      history.filter(r => r.mode === "category" && r.category === category)
    );
  });

  return {
    daily: topByScore(history.filter(r => withinWindow(r, "daily"))),
    weekly: topByScore(history.filter(r => withinWindow(r, "weekly"))),
    allTime: topByScore(history),
    byCategory
  };
}

// ===== 통계 및 진행도 =====
function getPlayCount() {
  return dataManager.getGameHistory().length;
}

function getCategoryAccuracyStats() {
  const totals = {};
  dataManager.getGameHistory().forEach(record => {
    Object.entries(record.categoryStats || {}).forEach(([category, stats]) => {
      if (!totals[category]) totals[category] = { correct: 0, total: 0 };
      totals[category].correct += stats.correct;
      totals[category].total += stats.total;
    });
  });
  return totals;
}

function buildGrowthChartSVG(history, maxPoints = 20) {
  const points = [...history]
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .slice(-maxPoints);

  if (points.length === 0) return null;

  const w = 400;
  const h = 160;
  const pad = 20;
  const scores = points.map(p => p.totalScore);
  const maxScore = Math.max(...scores, 1);
  const y = score => h - pad - (score / maxScore) * (h - 2 * pad);

  if (points.length === 1) {
    return `<svg viewBox="0 0 ${w} ${h}" class="growth-chart-svg">
      <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" class="chart-axis" />
      <circle cx="${w / 2}" cy="${y(scores[0])}" r="4" class="chart-point" />
    </svg>`;
  }

  const xStep = (w - 2 * pad) / (points.length - 1);
  const coords = scores.map((score, i) => `${pad + i * xStep},${y(score)}`);
  const circles = coords
    .map(c => {
      const [cx, cy] = c.split(",");
      return `<circle cx="${cx}" cy="${cy}" r="3" class="chart-point" />`;
    })
    .join("");

  return `<svg viewBox="0 0 ${w} ${h}" class="growth-chart-svg">
    <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" class="chart-axis" />
    <polyline points="${coords.join(" ")}" class="chart-line" fill="none" />
    ${circles}
  </svg>`;
}
