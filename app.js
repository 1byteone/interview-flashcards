window.render = window.render || function(){};
const BANK = window.BANK || [];
const STORAGE_KEY = 'interview-flashcards-v2';

// Global error capture for debugging
window._appErrors = [];
window._appErrors.push = function(...args) {
  Array.prototype.push.call(this, ...args);
  try {
    var el = document.getElementById('app-errors');
    if (!el) {
      el = document.createElement('div');
      el.id = 'app-errors';
      el.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:#111;color:#fff;padding:10px;font:11px monospace;z-index:99999;max-height:30vh;overflow:auto;white-space:pre-wrap;';
      document.body.appendChild(el);
    }
    el.textContent = 'ERRORS:\n' + window._appErrors.join('\n');
  } catch (e) {}
};

window.onerror = function(msg, url, line) {
  window._appErrors.push('GLOBAL: ' + msg + ' @ ' + url + ':' + line);
  return false;
};

window.addEventListener('error', function(e) {
  window._appErrors.push('UNCAUGHT: ' + e.message + ' @ ' + (e.filename || '') + ':' + (e.lineno || ''));
});

window.addEventListener('unhandledrejection', function(e) {
  window._appErrors.push('REJECTION: ' + (e.reason && e.reason.message ? e.reason.message : String(e.reason)));
});

function report(label) {
  try { console.log('APP_TRACE:', label); } catch (e) {}
}

function reportInitError(label, err) {
  try {
    var el = document.createElement('pre');
    el.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:#111;color:#fff;padding:10px;font:12px monospace;z-index:9999;max-height:40vh;overflow:auto;';
    el.textContent = 'INIT ERROR ' + label + ': ' + (err && err.message ? err.message : String(err));
    document.body.appendChild(el);
  } catch (e) {}
}

report('start');
const state = {
  page: 'home',
  filter: 'all',
  searchQuery: '',
  bookmarkedIds: new Set(),
  completedIds: new Set(),
  currentQuestionId: null,
  showAnswer: false,
  mode: 'browse',
  practiceQueue: [],
  practiceIndex: 0,
  practiceWrong: [],
  practiceFinished: false,
  practiceSettings: { count: 10, topic: 'all', difficulty: 'all' },
  wrongHistory: {},
  wrongPracticeMode: false,
  reviewMode: false,
  reviewQueue: [],
  reviewIndex: 0,
  reviewRatings: [],
  codeDrafts: {},
  checklists: {}
};
window.state = state;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.bookmarkedIds = new Set(saved.bookmarkedIds || []);
    state.completedIds = new Set(saved.completedIds || []);
    if (saved.practiceWrong) state.practiceWrong = saved.practiceWrong;
    if (saved.wrongHistory) state.wrongHistory = saved.wrongHistory;
    if (saved.codeDrafts) state.codeDrafts = saved.codeDrafts;
    if (saved.checklists) state.checklists = saved.checklists;
  } catch (e) { console.error('loadState failed', e); }
  try {
    if (typeof SM2Engine !== 'undefined') {
      state._sm2 = new SM2Engine();
      const savedSm2 = localStorage.getItem(STORAGE_KEY + ':sm2');
      if (savedSm2) {
        try { state._sm2.importState(JSON.parse(savedSm2)); } catch (e) { console.error('SM2 restore failed', e); }
      }
    }
  } catch (e) { console.error('SM2 init failed', e); }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      bookmarkedIds: [...state.bookmarkedIds],
      completedIds: [...state.completedIds],
      practiceWrong: state.practiceWrong,
      wrongHistory: state.wrongHistory,
      codeDrafts: state.codeDrafts,
      checklists: state.checklists
    }));
  } catch (e) { console.error('saveState failed', e); }
}

function recordWrong(questionId, chosenIndex) {
  if (!state.wrongHistory[questionId]) state.wrongHistory[questionId] = { count: 0, lastChosen: null, lastAt: 0 };
  state.wrongHistory[questionId].count++;
  state.wrongHistory[questionId].lastChosen = chosenIndex;
  state.wrongHistory[questionId].lastAt = Date.now();
  saveState();
}

function getWrongQuestions() {
  const wrongIds = Object.keys(state.wrongHistory).filter(id => state.wrongHistory[id] && state.wrongHistory[id].count > 0);
  return BANK.filter(q => wrongIds.includes(q.id));
}

function clearWrongHistory(questionId) {
  if (questionId) {
    delete state.wrongHistory[questionId];
  } else {
    state.wrongHistory = {};
  }
  saveState();
  render();
}

function toggleBookmark(questionId) {
  if (state.bookmarkedIds.has(questionId)) state.bookmarkedIds.delete(questionId);
  else state.bookmarkedIds.add(questionId);
  saveState();
  render();
}

function toggleComplete(questionId) {
  if (state.completedIds.has(questionId)) state.completedIds.delete(questionId);
  else state.completedIds.add(questionId);
  saveState();
  render();
}

function getStats() {
  const topicCounts = {};
  BANK.forEach(q => { topicCounts[q.topic] = (topicCounts[q.topic] || 0) + 1; });
  return {
    total: BANK.length,
    completed: state.completedIds.size,
    bookmarked: state.bookmarkedIds.size,
    topicCounts
  };
}

function getDifficultyColor(d) {
  if (d === '简单') return '#4CAF50';
  if (d === '中等') return '#FF9800';
  if (d === '困难') return '#F44336';
  return '#999';
}

function setFilter(filter) {
  state.filter = filter;
  state.searchQuery = '';
  navigateTo('questions');
}

function handleSearch(event) {
  state.searchQuery = event.target.value;
  render();
}

function getFilteredQuestions() {
  let qs = BANK;
  if (state.filter === 'bookmarked') qs = qs.filter(q => state.bookmarkedIds.has(q.id));
  if (state.filter === 'completed') qs = qs.filter(q => state.completedIds.has(q.id));
  if (state.filter === 'wrong') qs = getWrongQuestions();
  if (state.searchQuery) {
    const s = state.searchQuery.toLowerCase();
    qs = qs.filter(q => q.question.toLowerCase().includes(s) || q.topic.toLowerCase().includes(s) || (q.tags || []).some(t => t.toLowerCase().includes(s)));
  }
  return qs;
}

function navigateTo(page, param) {
  state.page = page;
  if (param) state.currentQuestionId = param;
  if (page === 'home') state.filter = 'all';
  if (page === 'questions' && state.filter === 'wrong') state.filter = 'all';
  window.location.hash = param ? page + '/' + param : page;
  render();
  updateNav();
}

function handleHashChange() {
  const hash = window.location.hash.replace('#', '') || 'home';
  const [page, param] = hash.split('/');
  state.page = page || 'home';
  if (param) state.currentQuestionId = param;
  render();
  updateNav();
}

function updateNav() {
  const nav = document.querySelector('.floating-nav');
  if (!nav) return;
  const links = nav.querySelectorAll('.nav-link');
  links.forEach(link => {
    const p = link.dataset.page;
    if (p === state.page || (p === 'questions' && (state.page === 'question' || state.page === 'bookmarks' || state.page === 'wrong-book'))) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

function renderProgressRing(percent, size = 64, strokeWidth = 6) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (percent / 100) * circumference;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform: rotate(-90deg);">
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--color-paper-3)" stroke-width="${strokeWidth}"/>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--color-accent-coral)" stroke-width="${strokeWidth}"
      stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round"
      style="transition: stroke-dashoffset 0.8s var(--ease-out);"/>
  </svg>`;
}

function renderQuestionCard(q) {
  const isCompleted = state.completedIds.has(q.id);
  const isBookmarked = state.bookmarkedIds.has(q.id);
  const difficultyColor = getDifficultyColor(q.difficulty);
  return `<article class="question-card" data-id="${q.id}">
    <div class="card-header">
      <span class="topic-tag">${q.topic}</span>
      <span class="difficulty-badge" style="background: ${difficultyColor}15; color: ${difficultyColor}; border: 1px solid ${difficultyColor}30;">${q.difficulty}</span>
    </div>
    <h3 class="question-title">${q.question}</h3>
    <div class="card-footer">
      <div class="tags">${(q.tags || []).map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <div class="card-actions">
        <button class="icon-btn ${isBookmarked ? 'active' : ''}" data-action="bookmark" data-id="${q.id}" title="收藏">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
        </button>
        <button class="icon-btn ${isCompleted ? 'active' : ''}" data-action="complete" data-id="${q.id}" title="已掌握">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
        </button>
      </div>
    </div>
  </article>`;
}

function renderQuestionDetail(q) {
  const isCode = q.type === 'code';
  const isCompleted = state.completedIds.has(q.id);
  const isBookmarked = state.bookmarkedIds.has(q.id);
  const difficultyColor = getDifficultyColor(q.difficulty);
  const allQuestions = BANK;
  const currentIndex = allQuestions.findIndex(x => x.id === q.id);
  const prev = currentIndex > 0 ? allQuestions[currentIndex - 1] : null;
  const next = currentIndex < allQuestions.length - 1 ? allQuestions[currentIndex + 1] : null;
  return `<article class="question-detail">
    <div class="detail-header">
      <button class="back-btn" data-action="back">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        返回
      </button>
      <div class="detail-meta">
        <span class="topic-tag">${q.topic}</span>
        <span class="difficulty-badge" style="background: ${difficultyColor}15; color: ${difficultyColor}; border: 1px solid ${difficultyColor}30;">${q.difficulty}</span>
        ${isCode ? '<span class="topic-tag" style="background: var(--color-accent-amber)20; color: var(--color-ink);">代码题</span>' : ''}
      </div>
    </div>
    <div class="detail-body">
      <h1 class="detail-question">${q.question}</h1>
      <div class="tags-row">${(q.tags || []).map(t => `<span class="tag">${t}</span>`).join('')}</div>
      ${isCode ? `
      <div class="code-detail">
        <div class="code-hint">
          <div class="code-hint-label">提示</div>
          <pre class="code-block">${q.codeHint}</pre>
        </div>
        <div class="code-editor">
          <div class="code-hint-label">在此粘贴你的代码</div>
          <textarea id="user-code" class="code-textarea" placeholder="// 在此输入你的 Java 代码" rows="8"></textarea>
          <div class="code-editor-actions">
            <button class="secondary-btn" data-action="save-code" data-id="${q.id}">保存草稿</button>
            <button class="secondary-btn" data-action="clear-code" data-id="${q.id}">清空</button>
          </div>
        </div>
        <button class="answer-toggle-btn" data-action="toggle-code-answer">显示参考答案</button>
        <div class="answer-box" style="display: none;">
          <div class="code-hint-label" style="margin-top: var(--space-md);">参考答案</div>
          <pre class="code-block reference">${q.referenceSolution}</pre>
          <div class="code-hint-label" style="margin-top: var(--space-md);">评分要点</div>
          <div class="answer-content">${q.answer}</div>
        </div>
      </div>
      ` : `
      <button class="answer-toggle-btn" data-action="toggle-answer">显示答案</button>
      <div class="answer-box" style="display: none;">
        <div class="answer-content">${q.answer}</div>
      </div>
      `}
    </div>
    <div class="detail-footer">
      <div class="nav-buttons">
        ${prev ? `<button class="secondary-btn" data-action="nav-question" data-id="${prev.id}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
          上一题
        </button>` : '<span></span>'}
        <div class="action-buttons">
          <button class="icon-btn large ${isBookmarked ? 'active' : ''}" data-action="bookmark" data-id="${q.id}" title="收藏">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </button>
          <button class="icon-btn large ${isCompleted ? 'active' : ''}" data-action="complete" data-id="${q.id}" title="已掌握">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </button>
        </div>
        ${next ? `<button class="secondary-btn" data-action="nav-question" data-id="${next.id}">
          下一题
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
        </button>` : '<span></span>'}
      </div>
    </div>
  </article>`;
}

function renderHome() {
  const stats = getStats();
  const progress = Math.round((stats.completed / stats.total) * 100);
  const topics = Object.entries(stats.topicCounts).map(([name, count]) => ({ name, count }));
  const recent = BANK.filter(q => state.completedIds.has(q.id)).slice(-3).reverse();
  const dueCount = getDueReviewCount();
  return `<div class="home-page">
    <section class="hero-section">
      <div class="hero-content">
        <div class="hero-badge">Java Interview</div>
        <h1 class="hero-title">面试刷题本<span class="wave">👋</span></h1>
        <p class="hero-subtitle">${BANK.length} 道精选 Java 面试题，涵盖基础、OOP、集合、JVM、并发、Spring、MySQL、Redis 等核心考点</p>
        <div class="hero-actions">
          <button class="primary-btn" data-action="go" data-page="questions">
            开始刷题
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
          <button class="primary-btn" data-action="start-practice">
            开始自测
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </button>
          <button class="secondary-btn" data-action="go" data-page="stats">
            查看进度
          </button>
          ${dueCount > 0 ? `<button class="secondary-btn" data-action="start-review">
            今日复习 (${dueCount})
          </button>` : ''}
        </div>
      </div>
      <div class="hero-visual">
        <div class="stat-card large">
          <div class="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
          </div>
          <div class="stat-number">${BANK.length}</div>
          <div class="stat-label">精选面试题</div>
        </div>
        <div class="stat-card accent">
          <div class="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
          </div>
          <div class="stat-number">${stats.completed}</div>
          <div class="stat-label">已掌握</div>
        </div>
        <div class="stat-card warm">
          <div class="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </div>
          <div class="stat-number">${stats.bookmarked}</div>
          <div class="stat-label">收藏题目</div>
        </div>
      </div>
    </section>

    <section class="topics-section">
      <h2 class="section-title">按考点分类</h2>
      <div class="topics-grid">
        ${topics.map(t => {
          const completedCount = BANK.filter(q => q.topic === t.name && state.completedIds.has(q.id)).length;
          const pct = Math.round((completedCount / t.count) * 100);
          return `<div class="topic-card" data-action="set-filter" data-filter="${t.name}">
            <div class="topic-header">
              <div class="topic-name">${t.name}</div>
              <div class="topic-progress-text">${completedCount}/${t.count}</div>
            </div>
            <div class="topic-progress-bar">
              <div class="topic-progress-fill" style="width: ${pct}%;"></div>
            </div>
            <div class="topic-count">${pct}% 完成</div>
          </div>`;
        }).join('')}
      </div>
    </section>

    ${recent.length > 0 ? `
    <section class="recent-section">
      <h2 class="section-title">最近掌握</h2>
      <div class="recent-list">
        ${recent.map(q => `<div class="recent-item" data-action="go-question" data-id="${q.id}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-pear)" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>
          <span>${q.topic}</span>
        </div>`).join('')}
      </div>
    </section>` : ''}

    <section class="cta-section">
      <div class="cta-card">
        <h2 class="cta-title">每天进步一点点</h2>
        <p class="cta-subtitle">坚持刷题，面试不再紧张</p>
        <button class="primary-btn large" data-action="go" data-page="questions">
          继续刷题
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>
      </div>
    </section>
  </div>`;
}

function renderQuestions() {
  const qs = getFilteredQuestions();
  const topics = Object.entries(BANK.reduce((acc, q) => { acc[q.topic] = (acc[q.topic] || 0) + 1; return acc; }, {}))
    .map(([name, count]) => ({ name, count }));
  return `<div class="questions-page">
    <div class="questions-header">
      <h1 class="page-title">题库</h1>
      <div class="header-actions">
        <div class="search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" id="search-input" placeholder="搜索题目、考点..." value="${state.searchQuery}" />
        </div>
        <button class="icon-btn" data-action="go" data-page="bookmarks" title="收藏">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
        </button>
      </div>
    </div>
    <div class="filter-bar" id="filter-bar">
      <button class="filter-chip ${state.filter === 'all' ? 'active' : ''}" data-action="set-filter" data-filter="all">全部 (${BANK.length})</button>
      <button class="filter-chip ${state.filter === 'bookmarked' ? 'active' : ''}" data-action="set-filter" data-filter="bookmarked">收藏 (${state.bookmarkedIds.size})</button>
      <button class="filter-chip ${state.filter === 'completed' ? 'active' : ''}" data-action="set-filter" data-filter="completed">已掌握 (${state.completedIds.size})</button>
      ${topics.map(t => `<button class="filter-chip ${state.filter === t.name ? 'active' : ''}" data-action="set-filter" data-filter="${t.name}">${t.name} (${t.count})</button>`).join('')}
    </div>
    <div class="questions-grid" id="questions-grid">
      ${qs.length > 0 ? qs.map(q => renderQuestionCard(q)).join('') : '<div class="empty-state">没有找到匹配的题目</div>'}
    </div>
  </div>`;
}

function renderQuestion() {
  const q = BANK.find(x => x.id === state.currentQuestionId);
  if (!q) return renderQuestions();
  return renderQuestionDetail(q);
}

function renderBookmarks() {
  const qs = BANK.filter(q => state.bookmarkedIds.has(q.id));
  return `<div class="questions-page">
    <h1 class="page-title">收藏</h1>
    <div class="questions-grid">
      ${qs.length > 0 ? qs.map(q => renderQuestionCard(q)).join('') : '<div class="empty-state">还没有收藏题目</div>'}
    </div>
  </div>`;
}

function renderWrongBook() {
  const wrongQs = getWrongQuestions();
  return `<div class="questions-page">
    <h1 class="page-title">错题本</h1>
    <div class="questions-grid" id="wrong-book-grid">
      ${wrongQs.length > 0 ? wrongQs.map(q => {
        const wh = state.wrongHistory[q.id];
        return `<article class="question-card" data-id="${q.id}">
          <div class="card-header">
            <span class="topic-tag">${q.topic}</span>
            <span class="difficulty-badge" style="background: ${getDifficultyColor(q.difficulty)}15; color: ${getDifficultyColor(q.difficulty)}; border: 1px solid ${getDifficultyColor(q.difficulty)}30;">${q.difficulty}</span>
            ${q.type === 'code' ? '<span class="topic-tag" style="background: var(--color-accent-amber)20; color: var(--color-ink);">代码题</span>' : ''}
          </div>
          <h3 class="question-title">${q.question}</h3>
          <div class="card-footer">
            <span class="wrong-count-badge">错 ${wh.count} 次</span>
            <button class="secondary-btn small" data-action="clear-wrong" data-id="${q.id}">移除</button>
          </div>
        </article>`;
      }).join('') : '<div class="empty-state">还没有错题，继续加油！</div>'}
    </div>
    <div class="stats-actions">
      <button class="secondary-btn" data-action="clear-all-wrong">清空错题本</button>
      ${wrongQs.length > 0 ? `<button class="primary-btn" data-action="wrong-practice">错题重练</button>` : ''}
    </div>
  </div>`;
}

function renderStats() {
  const stats = getStats();
  const progress = Math.round((stats.completed / stats.total) * 100);
  const topicStats = Object.entries(stats.topicCounts).map(([name, total]) => {
    const completed = BANK.filter(q => q.topic === name && state.completedIds.has(q.id)).length;
    const pct = Math.round((completed / total) * 100);
    return { name, total, completed, pct };
  }).sort((a, b) => b.pct - a.pct);
  const easyCompleted = BANK.filter(q => q.difficulty === '简单' && state.completedIds.has(q.id)).length;
  const mediumCompleted = BANK.filter(q => q.difficulty === '中等' && state.completedIds.has(q.id)).length;
  const hardCompleted = BANK.filter(q => q.difficulty === '困难' && state.completedIds.has(q.id)).length;
  return `<div class="stats-page">
    <h1 class="page-title">学习统计</h1>
    <div class="stats-overview">
      <div class="stat-card large">
        ${renderProgressRing(progress)}
        <div class="stat-info">
          <div class="stat-number large">${progress}%</div>
          <div class="stat-label">总进度 · ${stats.completed}/${stats.total} 题</div>
        </div>
      </div>
      <div class="mini-stats">
        <div class="mini-stat">
          <div class="mini-stat-value">${stats.bookmarked}</div>
          <div class="mini-stat-label">收藏</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value">${BANK.length - stats.completed}</div>
          <div class="mini-stat-label">待刷</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value">${new Set(BANK.filter(q => state.completedIds.has(q.id)).map(q => q.topic)).size}/${Object.keys(stats.topicCounts).length}</div>
          <div class="mini-stat-label">覆盖考点</div>
        </div>
      </div>
    </div>
    <div class="difficulty-breakdown">
      <h2 class="section-title">难度分布</h2>
      <div class="difficulty-bars">
        <div class="diff-bar">
          <div class="diff-label">简单 · ${easyCompleted}/${BANK.filter(q => q.difficulty === '简单').length}</div>
          <div class="diff-track"><div class="diff-fill pear" style="width: ${(easyCompleted / BANK.filter(q => q.difficulty === '简单').length) * 100}%;"></div></div>
        </div>
        <div class="diff-bar">
          <div class="diff-label">中等 · ${mediumCompleted}/${BANK.filter(q => q.difficulty === '中等').length}</div>
          <div class="diff-track"><div class="diff-fill amber" style="width: ${(mediumCompleted / BANK.filter(q => q.difficulty === '中等').length) * 100}%;"></div></div>
        </div>
        <div class="diff-bar">
          <div class="diff-label">困难 · ${hardCompleted}/${BANK.filter(q => q.difficulty === '困难').length}</div>
          <div class="diff-track"><div class="diff-fill coral" style="width: ${(hardCompleted / BANK.filter(q => q.difficulty === '困难').length) * 100}%;"></div></div>
        </div>
      </div>
    </div>
    <div class="topic-progress-section">
      <h2 class="section-title">考点掌握度</h2>
      <div class="topic-progress-list">
        ${topicStats.map(t => `<div class="topic-progress-item">
          <div class="topic-progress-header">
            <span class="topic-name">${t.name}</span>
            <span class="topic-progress-text">${t.completed}/${t.total} · ${t.pct}%</span>
          </div>
          <div class="topic-progress-bar">
            <div class="topic-progress-fill" style="width: ${t.pct}%;"></div>
          </div>
        </div>`).join('')}
      </div>
    </div>
    <div class="stats-actions">
      <button class="secondary-btn" data-action="reset-progress">重置进度</button>
    </div>
  </div>`;
}

function renderPracticeSettings() {
  const topics = Object.entries(BANK.reduce((acc, q) => { acc[q.topic] = (acc[q.topic] || 0) + 1; return acc; }, {}))
    .map(([name, count]) => ({ name, count }));
  return `<div class="practice-page">
    <h1 class="page-title">自测练习</h1>
    <div class="settings-card">
      <div class="setting-group">
        <label class="setting-label">题目数量</label>
        <div class="setting-options">
          ${[5, 10, 20, 50].map(n => `<button class="filter-chip ${state.practiceSettings.count === n ? 'active' : ''}" data-action="set-count" data-count="${n}">${n} 题</button>`).join('')}
        </div>
      </div>
      <div class="setting-group">
        <label class="setting-label">考点</label>
        <div class="setting-options">
          <button class="filter-chip ${state.practiceSettings.topic === 'all' ? 'active' : ''}" data-action="set-topic" data-topic="all">全部</button>
          ${topics.map(t => `<button class="filter-chip ${state.practiceSettings.topic === t.name ? 'active' : ''}" data-action="set-topic" data-topic="${t.name}">${t.name}</button>`).join('')}
        </div>
      </div>
      <div class="setting-group">
        <label class="setting-label">难度</label>
        <div class="setting-options">
          ${['all', '简单', '中等', '困难'].map(d => `<button class="filter-chip ${state.practiceSettings.difficulty === d ? 'active' : ''}" data-action="set-difficulty" data-difficulty="${d}">${d === 'all' ? '全部' : d}</button>`).join('')}
        </div>
      </div>
      <button class="primary-btn large" data-action="start-practice">开始练习</button>
    </div>
  </div>`;
}

function startPractice() {
  let qs = BANK;
  if (state.practiceSettings.topic !== 'all') qs = qs.filter(q => q.topic === state.practiceSettings.topic);
  if (state.practiceSettings.difficulty !== 'all') qs = qs.filter(q => q.difficulty === state.practiceSettings.difficulty);
  if (state.wrongPracticeMode) {
    qs = BANK.filter(q => state.wrongHistory[q.id] && state.wrongHistory[q.id].count > 0);
  }
  qs = qs.sort(() => Math.random() - 0.5).slice(0, state.practiceSettings.count);
  if (!qs.length) { alert('没有符合条件的题目'); return; }
  state.practiceQueue = qs;
  state.practiceIndex = 0;
  state.practiceWrong = [];
  state.practiceFinished = false;
  state.mode = 'practice';
  navigateTo('practice');
}

function renderPracticeQuestion() {
  if (state.practiceIndex >= state.practiceQueue.length) {
    state.practiceFinished = true;
    return navigateTo('practice-result');
  }
  const q = state.practiceQueue[state.practiceIndex];
  const progress = ((state.practiceIndex) / state.practiceQueue.length) * 100;
  const isCode = q.type === 'code';
  return `<div class="practice-page">
    <div class="practice-header">
      <div class="practice-progress">
        <div class="practice-progress-track"><div class="practice-progress-fill" style="width: ${progress}%;"></div></div>
        <div class="practice-progress-text">${state.practiceIndex + 1} / ${state.practiceQueue.length}</div>
      </div>
      <button class="secondary-btn small" data-action="go" data-page="home">退出练习</button>
    </div>
    <div class="practice-card">
      <div class="card-header">
        <span class="topic-tag">${q.topic}</span>
        <span class="difficulty-badge" style="background: ${getDifficultyColor(q.difficulty)}15; color: ${getDifficultyColor(q.difficulty)}; border: 1px solid ${getDifficultyColor(q.difficulty)}30;">${q.difficulty}</span>
        ${isCode ? '<span class="topic-tag" style="background: var(--color-accent-amber)20; color: var(--color-ink);">代码题</span>' : ''}
      </div>
      <h2 class="practice-question">${q.question}</h2>
      ${isCode ? renderCodeQuestion(q) : `
      <div class="choices-grid">
        ${q.choices.map((c, i) => `<button class="choice-btn" data-action="answer" data-id="${q.id}" data-index="${i}">${c}</button>`).join('')}
      </div>`}
    </div>
  </div>`;
}

function renderCodeQuestion(q) {
  return `<div class="code-question">
    <div class="code-hint">
      <div class="code-hint-label">提示</div>
      <pre class="code-block">${q.codeHint}</pre>
    </div>
    <div class="code-input-section">
      <label class="code-input-label">你的代码</label>
      <textarea id="code-input" class="code-input" placeholder="在此输入代码..." rows="12" spellcheck="false"></textarea>
    </div>
    <div class="code-actions">
      <button class="secondary-btn" data-action="reveal-code" data-id="${q.id}">查看参考答案</button>
      <button class="primary-btn" data-action="submit-code" data-id="${q.id}">提交并下一题</button>
      <button class="secondary-btn" data-action="grade-code" data-correct="true" data-id="${q.id}">我答对了</button>
      <button class="secondary-btn" data-action="grade-code" data-correct="false" data-id="${q.id}">我答错了</button>
    </div>
    <div class="answer-box" style="display: none;">
      <div class="code-hint-label" style="margin-top: var(--space-md);">参考答案</div>
      <pre class="code-block reference">${q.referenceSolution}</pre>
      <div class="code-hint-label" style="margin-top: var(--space-md);">评分要点</div>
      <div class="answer-content">${q.answer}</div>
    </div>
  </div>`;
}

function renderPracticeResult() {
  const total = state.practiceQueue.length;
  const wrongCount = state.practiceWrong.length;
  const correctCount = total - wrongCount;
  const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  return `<div class="practice-page result-page">
    <div class="result-card ${score >= 60 ? 'pass' : 'fail'}">
      <div class="result-emoji">${score >= 60 ? '🎉' : '💪'}</div>
      <h1 class="result-title">练习完成</h1>
      <div class="result-score">${score} 分</div>
      <div class="result-stats">
        <div class="result-stat"><div class="result-stat-value">${total}</div><div class="result-stat-label">总题数</div></div>
        <div class="result-stat"><div class="result-stat-value">${correctCount}</div><div class="result-stat-label">正确</div></div>
        <div class="result-stat"><div class="result-stat-value">${wrongCount}</div><div class="result-stat-label">错误</div></div>
      </div>
      <div class="result-actions">
        <button class="primary-btn large" data-action="start-practice">再练一次</button>
        <button class="secondary-btn large" data-action="go" data-page="home">返回首页</button>
      </div>
    </div>
  </div>`;
}

function getDueReviewCount() {
  if (state._sm2) {
    const due = state._sm2.getDueIds(BANK.map(q => q.id)).length;
    if (due > 0) return due;
  }
  return state.completedIds.size;
}

function startReview() {
  let due = [];
  if (state._sm2) {
    due = state._sm2.getDueIds(BANK.map(q => q.id));
  }
  if (!due.length) {
    due = BANK.filter(q => state.completedIds.has(q.id)).map(q => q.id);
  }
  if (!due.length) {
    alert('今天没有需要复习的题目！');
    return;
  }
  state.reviewMode = true;
  state.reviewQueue = due.slice();
  state.reviewIndex = 0;
  state.reviewRatings = [];
  navigateTo('review');
}

function gradeReview(quality) {
  const qid = state.reviewQueue[state.reviewIndex];
  if (!qid) return;
  if (state._sm2) {
    state._sm2.update(qid, quality);
    state._sm2.persist();
  }
  state.reviewRatings.push({ id: qid, quality });
  state.reviewIndex++;
  if (state.reviewIndex >= state.reviewQueue.length) {
    state.reviewMode = false;
    navigateTo('review-result');
  } else {
    render();
  }
}

function renderReviewQuestion() {
  if (state.reviewIndex >= state.reviewQueue.length) {
    state.reviewMode = false;
    return navigateTo('review-result');
  }
  const qid = state.reviewQueue[state.reviewIndex];
  const q = BANK.find(x => x.id === qid);
  if (!q) {
    state.reviewIndex++;
    return renderReviewQuestion();
  }
  const progress = ((state.reviewIndex) / state.reviewQueue.length) * 100;
  const isCode = q.type === 'code';
  return `<div class="practice-page">
    <div class="practice-header">
      <div class="practice-progress">
        <div class="practice-progress-track"><div class="practice-progress-fill" style="width: ${progress}%;"></div></div>
        <div class="practice-progress-text">${state.reviewIndex + 1} / ${state.reviewQueue.length}</div>
      </div>
      <button class="secondary-btn small" data-action="go" data-page="home">退出复习</button>
    </div>
    <div class="practice-card">
      <div class="card-header">
        <span class="topic-tag">${q.topic}</span>
        <span class="difficulty-badge" style="background: ${getDifficultyColor(q.difficulty)}15; color: ${getDifficultyColor(q.difficulty)}; border: 1px solid ${getDifficultyColor(q.difficulty)}30;">${q.difficulty}</span>
        ${isCode ? '<span class="topic-tag" style="background: var(--color-accent-amber)20; color: var(--color-ink);">代码题</span>' : ''}
      </div>
      <h2 class="practice-question">${q.question}</h2>
      ${isCode ? `
      <div class="code-question">
        <div class="code-hint">
          <div class="code-hint-label">提示</div>
          <pre class="code-block">${q.codeHint}</pre>
        </div>
        <button class="answer-toggle-btn" data-action="toggle-code-answer">显示参考答案</button>
        <div class="answer-box" style="display: none;">
          <div class="code-hint-label" style="margin-top: var(--space-md);">参考答案</div>
          <pre class="code-block reference">${q.referenceSolution}</pre>
          <div class="code-hint-label" style="margin-top: var(--space-md);">评分要点</div>
          <div class="answer-content">${q.answer}</div>
        </div>
      </div>
      ` : `
      <button class="answer-toggle-btn" data-action="toggle-answer">显示答案</button>
      <div class="answer-box" style="display: none;">
        <div class="answer-content">${q.answer}</div>
      </div>
      `}
      <div class="review-rating" style="margin-top: var(--space-lg);">
        <div class="code-hint-label" style="margin-bottom: var(--space-sm);">你对这道题的掌握程度？</div>
        <div class="setting-options">
          <button class="filter-chip" data-action="grade" data-quality="0" style="border-color: var(--color-accent-coral); color: var(--color-accent-coral);">😵 完全不会</button>
          <button class="filter-chip" data-action="grade" data-quality="1" style="border-color: var(--color-accent-amber); color: var(--color-accent-amber);">😓 有点难</button>
          <button class="filter-chip" data-action="grade" data-quality="2" style="border-color: var(--color-accent-pear); color: var(--color-accent-pear);">😊 还行</button>
          <button class="filter-chip" data-action="grade" data-quality="3" style="border-color: #4CAF50; color: #4CAF50;">😎 轻松</button>
        </div>
      </div>
    </div>
  </div>`;
}

function renderReviewResult() {
  const total = state.reviewQueue.length;
  const ratings = state.reviewRatings;
  const avg = ratings.length ? (ratings.reduce((s, r) => s + r.quality, 0) / ratings.length).toFixed(1) : 0;
  return `<div class="practice-page result-page">
    <div class="result-card pass">
      <div class="result-emoji">🧠</div>
      <h1 class="result-title">复习完成</h1>
      <div class="result-score">${total} 题</div>
      <div class="result-stats">
        <div class="result-stat"><div class="result-stat-value">${avg}</div><div class="result-stat-label">平均评分</div></div>
      </div>
      <div class="result-actions">
        <button class="primary-btn large" data-action="go" data-page="home">返回首页</button>
      </div>
    </div>
  </div>`;
}

function render() {
  report('render start');
  const app = document.getElementById('app');
  if (!app) return;
  let content = '';
  switch (state.page) {
    case 'home': content = renderHome(); break;
    case 'questions': content = renderQuestions(); break;
    case 'question': content = renderQuestion(); break;
    case 'bookmarks': content = renderBookmarks(); break;
    case 'wrong-book': content = renderWrongBook(); break;
    case 'stats': content = renderStats(); break;
    case 'practice': content = state.practiceFinished ? renderPracticeResult() : (state.practiceQueue.length ? renderPracticeQuestion() : renderPracticeSettings()); break;
    case 'practice-result': content = renderPracticeResult(); break;
    case 'review': content = renderReviewQuestion(); break;
    case 'review-result': content = renderReviewResult(); break;
    default: content = renderHome();
  }
  report('render set innerHTML len=' + (content||'').length);
  app.innerHTML = content;
  report('render after innerHTML');
  updateNav();
  bindEvents();
  report('render end');
}

function bindEvents() {
  const app = document.getElementById('app');
  if (!app) return;
  app.onclick = function(e) {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const page = btn.dataset.page;
    switch (action) {
      case 'go':
        navigateTo(page);
        break;
      case 'go-question':
        navigateTo('question', id);
        break;
      case 'bookmark':
        toggleBookmark(id);
        break;
      case 'complete':
        toggleComplete(id);
        break;
      case 'back':
        navigateTo('questions');
        break;
      case 'nav-question':
        navigateTo('question', id);
        break;
      case 'toggle-answer':
      case 'toggle-code-answer': {
        const box = btn.nextElementSibling;
        if (box && box.classList.contains('answer-box')) {
          const hidden = box.style.display === 'none';
          box.style.display = hidden ? 'block' : 'none';
          btn.textContent = hidden ? '隐藏答案' : '显示答案';
        }
        break;
      }
      case 'start-practice':
        state.mode = 'practice';
        state.practiceQueue = [];
        state.practiceFinished = false;
        navigateTo('practice');
        break;
      case 'start-review':
        startReview();
        break;
      case 'set-filter':
        setFilter(btn.dataset.filter);
        break;
      case 'set-count':
        state.practiceSettings.count = parseInt(btn.dataset.count);
        render();
        break;
      case 'set-topic':
        state.practiceSettings.topic = btn.dataset.topic;
        render();
        break;
      case 'set-difficulty':
        state.practiceSettings.difficulty = btn.dataset.difficulty;
        render();
        break;
      case 'answer': {
        const qid = btn.dataset.id;
        const idx = parseInt(btn.dataset.index);
        const q = state.practiceQueue[state.practiceIndex];
        if (!q) return;
        const isCorrect = q.correct === idx;
        if (!isCorrect) recordWrong(qid, idx);
        const next = state.practiceIndex + 1;
        if (next >= state.practiceQueue.length) {
          state.practiceFinished = true;
          navigateTo('practice-result');
        } else {
          state.practiceIndex = next;
          render();
        }
        break;
      }
      case 'submit-code': {
        const code = (document.getElementById('code-input') || {}).value || '';
        saveState();
        state.practiceIndex++;
        if (state.practiceIndex >= state.practiceQueue.length) {
          state.practiceFinished = true;
          navigateTo('practice-result');
        } else {
          render();
        }
        break;
      }
      case 'grade-code': {
        const correct = btn.dataset.correct === 'true';
        if (!correct) recordWrong(btn.dataset.id, -1);
        state.practiceIndex++;
        if (state.practiceIndex >= state.practiceQueue.length) {
          state.practiceFinished = true;
          navigateTo('practice-result');
        } else {
          render();
        }
        break;
      }
      case 'reveal-code': {
        const answerBox = btn.nextElementSibling;
        if (answerBox) answerBox.style.display = answerBox.style.display === 'none' ? 'block' : 'none';
        break;
      }
      case 'save-code': {
        const code = (document.getElementById('user-code') || {}).value || '';
        state.codeDrafts[btn.dataset.id] = code;
        saveState();
        alert('草稿已保存');
        break;
      }
      case 'clear-code': {
        state.codeDrafts[btn.dataset.id] = '';
        const el = document.getElementById('user-code');
        if (el) el.value = '';
        saveState();
        break;
      }
      case 'grade':
        gradeReview(parseInt(btn.dataset.quality));
        break;
      case 'clear-wrong':
        clearWrongHistory(btn.dataset.id);
        break;
      case 'clear-all-wrong':
        if (confirm('确定清空所有错题记录吗？')) clearWrongHistory();
        break;
      case 'wrong-practice':
        startWrongPractice();
        break;
      case 'reset-progress':
        if (confirm('确定要清空所有进度吗？')) {
          state.bookmarkedIds.clear();
          state.completedIds.clear();
          saveState();
          render();
        }
        break;
    }
  };
}

function startWrongPractice() {
  const wrongQs = getWrongQuestions();
  if (!wrongQs.length) return;
  state.practiceQueue = wrongQs.slice();
  state.practiceIndex = 0;
  state.practiceWrong = [];
  state.practiceFinished = false;
  state.wrongPracticeMode = true;
  state.mode = 'practice';
  navigateTo('practice');
}

function init() {
  report('init start');
  const app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = '<h1>DEBUG: init() executed successfully</h1>';
  if (typeof BANK === 'undefined') {
    report('BANK missing, retry');
    setTimeout(init, 50);
    return;
  }
  report('BANK loaded, len=' + BANK.length);
  app.innerHTML = '<h1>DEBUG: init() executed successfully, BANK=' + BANK.length + '</h1>';
  loadState();
  handleHashChange();
  window.addEventListener('hashchange', handleHashChange);
  report('init complete');
}

window.navigateTo = navigateTo;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
