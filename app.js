const BANK = window.BANK || [];

const STORAGE_KEY = 'interview-flashcards-v2';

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

function getDueReviewCount() {
  if (!state._sm2) return 0;
  return state._sm2.getDueCards(new Date()).length;
}

function startReview() {
  if (!state._sm2) return;
  const due = state._sm2.getDueCards(new Date());
  if (!due.length) {
    alert('今天没有需要复习的题目！');
    return;
  }
  state.reviewMode = true;
  state.reviewQueue = due.map(c => c.id);
  state.reviewIndex = 0;
  state.reviewRatings = [];
  navigateTo('review');
}

function gradeReview(quality) {
  const qid = state.reviewQueue[state.reviewIndex];
  if (!qid) return;
  if (state._sm2) {
    state._sm2.grade(qid, quality);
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
      <button class="secondary-btn small" onclick="navigateTo('home')">退出复习</button>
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
        <button id="toggle-answer-btn" class="answer-toggle-btn" onclick="toggleCodeAnswer()">显示参考答案</button>
        <div id="answer-text" class="answer-box" style="display: none;">
          <div class="code-hint-label" style="margin-top: var(--space-md);">参考答案</div>
          <pre class="code-block reference">${q.referenceSolution}</pre>
          <div class="code-hint-label" style="margin-top: var(--space-md);">评分要点</div>
          <div class="answer-content">${q.answer}</div>
        </div>
      </div>
      ` : `
      <button id="toggle-answer-btn" class="answer-toggle-btn" onclick="toggleAnswer()">显示答案</button>
      <div id="answer-text" class="answer-box" style="display: none;">
        <div class="answer-content">${q.answer}</div>
      </div>
      `}
      <div class="review-rating" style="margin-top: var(--space-lg);">
        <div class="code-hint-label" style="margin-bottom: var(--space-sm);">你对这道题的掌握程度？</div>
        <div class="setting-options">
          <button class="filter-chip" onclick="gradeReview(0)" style="border-color: var(--color-accent-coral); color: var(--color-accent-coral);">😵 完全不会</button>
          <button class="filter-chip" onclick="gradeReview(1)" style="border-color: var(--color-accent-amber); color: var(--color-accent-amber);">😓 有点难</button>
          <button class="filter-chip" onclick="gradeReview(2)" style="border-color: var(--color-accent-pear); color: var(--color-accent-pear);">😊 还行</button>
          <button class="filter-chip" onclick="gradeReview(3)" style="border-color: #4CAF50; color: #4CAF50;">😎 轻松</button>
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
        <button class="primary-btn large" onclick="navigateTo('home')">返回首页</button>
      </div>
    </div>
  </div>`;
}

function getFilteredQuestions() {
  let qs = BANK;
  if (state.filter === 'bookmarked') qs = qs.filter(q => state.bookmarkedIds.has(q.id));
  if (state.filter === 'completed') qs = qs.filter(q => state.completedIds.has(q.id));
  if (state.searchQuery) {
    const s = state.searchQuery.toLowerCase();
    qs = qs.filter(q => q.question.toLowerCase().includes(s) || q.topic.toLowerCase().includes(s) || q.tags.some(t => t.toLowerCase().includes(s)));
  }
  return qs;
}

function getStats() {
  const total = BANK.length;
  const completed = state.completedIds.size;
  const bookmarked = state.bookmarkedIds.size;
  const topicCounts = {};
  BANK.forEach(q => { topicCounts[q.topic] = (topicCounts[q.topic] || 0) + 1; });
  return { total, completed, bookmarked, topicCounts };
}

function navigateTo(page, questionId = null) {
  state.page = page;
  state.currentQuestionId = questionId;
  state.showAnswer = false;
  if (page === 'question' && questionId) {
    window.location.hash = `#question/${questionId}`;
  } else if (page === 'bookmarks') {
    window.location.hash = '#bookmarks';
  } else if (page === 'wrong-book') {
    window.location.hash = '#wrong-book';
  } else if (page === 'stats') {
    window.location.hash = '#stats';
  } else if (page === 'questions') {
    window.location.hash = '#questions';
  } else if (page === 'practice') {
    window.location.hash = '#practice';
  } else if (page === 'review') {
    window.location.hash = '#review';
  } else if (page === 'review-result') {
    window.location.hash = '#review-result';
  } else {
    window.location.hash = '';
  }
  render();
  window.scrollTo(0, 0);
}

function handleHashChange() {
  const hash = window.location.hash.slice(1);
  if (hash.startsWith('question/')) {
    const id = hash.split('/')[1];
    const q = BANK.find(x => x.id === id);
    if (q) {
      state.page = 'question';
      state.currentQuestionId = id;
      state.showAnswer = false;
      render();
      window.scrollTo(0, 0);
    }
  } else if (hash === 'bookmarks') {
    state.page = 'bookmarks';
    render();
    window.scrollTo(0, 0);
  } else if (hash === 'wrong-book') {
    state.page = 'wrong-book';
    render();
    window.scrollTo(0, 0);
  } else if (hash === 'stats') {
    state.page = 'stats';
    render();
    window.scrollTo(0, 0);
  } else if (hash === 'questions') {
    state.page = 'questions';
    render();
    window.scrollTo(0, 0);
  } else if (hash === 'practice' || hash === 'practice-result') {
    state.page = hash === 'practice-result' ? 'practice-result' : 'practice';
    render();
    window.scrollTo(0, 0);
  } else if (hash === 'review' || hash === 'review-result') {
    state.page = hash === 'review-result' ? 'review-result' : 'review';
    render();
    window.scrollTo(0, 0);
  } else if (hash === '') {
    state.page = 'home';
    render();
    window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', handleHashChange);

function toggleBookmark(id, event) {
  if (event) event.stopPropagation();
  if (state.bookmarkedIds.has(id)) state.bookmarkedIds.delete(id);
  else state.bookmarkedIds.add(id);
  saveState();
  render();
}

function toggleComplete(id, event) {
  if (event) event.stopPropagation();
  if (state.completedIds.has(id)) state.completedIds.delete(id);
  else state.completedIds.add(id);
  saveState();
  render();
}

function toggleAnswer() {
  state.showAnswer = !state.showAnswer;
  const ans = document.getElementById('answer-text');
  if (ans) {
    ans.style.display = state.showAnswer ? 'block' : 'none';
    const btn = document.getElementById('toggle-answer-btn');
    if (btn) btn.textContent = state.showAnswer ? '隐藏答案' : '显示答案';
  }
}

function toggleCodeAnswer() {
  const ans = document.getElementById('answer-text');
  if (ans) {
    const isHidden = ans.style.display === 'none';
    ans.style.display = isHidden ? 'block' : 'none';
    const btn = document.getElementById('toggle-answer-btn');
    if (btn) btn.textContent = isHidden ? '隐藏参考答案' : '显示参考答案';
  }
}

function saveUserCode(questionId) {
  const textarea = document.getElementById('user-code');
  if (!textarea) return;
  state.codeDrafts[questionId] = textarea.value;
  saveState();
  alert('草稿已保存');
}

function clearUserCode(questionId) {
  const textarea = document.getElementById('user-code');
  if (!textarea) return;
  textarea.value = '';
  delete state.codeDrafts[questionId];
  saveState();
}

function toggleChecklistItem(questionId, index) {
  if (!state.checklists[questionId]) state.checklists[questionId] = {};
  state.checklists[questionId][index] = !state.checklists[questionId][index];
  saveState();
}

function getChecklistState(questionId, index) {
  return !!(state.checklists && state.checklists[questionId] && state.checklists[questionId][index]);
}

function restoreCodeDraft(questionId) {
  const textarea = document.getElementById('user-code');
  if (!textarea) return;
  const draft = state.codeDrafts && state.codeDrafts[questionId];
  if (typeof draft === 'string') {
    textarea.value = draft;
  }
}

function setFilter(f) {
  state.filter = f;
  state.page = 'questions';
  render();
}

function handleSearch(e) {
  state.searchQuery = e.target.value;
  state.page = 'questions';
  render();
}

function getDifficultyColor(d) {
  if (d === '简单') return 'var(--color-accent-pear)';
  if (d === '中等') return 'var(--color-accent-amber)';
  return 'var(--color-accent-coral)';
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

function renderTopicPill(topic, count) {
  const isActive = state.filter === topic;
  return `<button onclick="setFilter('${isActive ? 'all' : topic}')" 
    style="padding: 6px 14px; border-radius: var(--radius-pill); border: 1.5px solid ${isActive ? 'var(--color-accent-coral)' : 'var(--color-paper-3)'}; 
    background: ${isActive ? 'var(--color-accent-coral)' : 'transparent'}; color: ${isActive ? 'white' : 'var(--color-ink-soft)'}; 
    font-size: 13px; cursor: pointer; transition: all var(--dur-fast) var(--ease-out); font-family: var(--font-body);">
    ${topic} · ${count}
  </button>`;
}

function renderQuestionCard(q) {
  const isCompleted = state.completedIds.has(q.id);
  const isBookmarked = state.bookmarkedIds.has(q.id);
  const difficultyColor = getDifficultyColor(q.difficulty);
  return `<article class="question-card" onclick="navigateTo('question', '${q.id}')" data-id="${q.id}">
    <div class="card-header">
      <span class="topic-tag">${q.topic}</span>
      <span class="difficulty-badge" style="background: ${difficultyColor}15; color: ${difficultyColor}; border: 1px solid ${difficultyColor}30;">${q.difficulty}</span>
    </div>
    <h3 class="question-title">${q.question}</h3>
    <div class="card-footer">
      <div class="tags">${q.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <div class="card-actions" onclick="event.stopPropagation()">
        <button class="icon-btn ${isBookmarked ? 'active' : ''}" onclick="toggleBookmark('${q.id}')" title="收藏">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
        </button>
        <button class="icon-btn ${isCompleted ? 'active' : ''}" onclick="toggleComplete('${q.id}')" title="已掌握">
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
      <button class="back-btn" onclick="navigateTo('questions')">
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
          <textarea id="user-code" class="code-textarea" placeholder="// 在此输入你的 Java 代码&#10;// 完成后可自行对照参考答案&#10;&#10;public class Solution {&#10;  public int method() {&#10;    // your code&#10;  }&#10;}" rows="8"></textarea>
          <div class="code-editor-actions">
            <button class="secondary-btn" onclick="saveUserCode('${q.id}')">保存草稿</button>
            <button class="secondary-btn" onclick="clearUserCode('${q.id}')">清空</button>
          </div>
        </div>
        <button id="toggle-answer-btn" class="answer-toggle-btn" onclick="toggleCodeAnswer()">显示参考答案</button>
        <div id="answer-text" class="answer-box" style="display: none;">
          <div class="code-hint-label" style="margin-top: var(--space-md);">参考答案</div>
          <pre class="code-block reference">${q.referenceSolution}</pre>
          <div class="code-hint-label" style="margin-top: var(--space-md);">评分要点</div>
          <div class="answer-content">${q.answer}</div>
          <div class="code-hint-label" style="margin-top: var(--space-md);">自我检查</div>
          <div class="checklist">
            ${(q.checklist || []).map((item, i) => `
              <label class="checklist-item">
                <input type="checkbox" onchange="toggleChecklistItem('${q.id}', ${i})" ${getChecklistState(q.id, i) ? 'checked' : ''}>
                <span>${item}</span>
              </label>
            `).join('')}
          </div>
        </div>
      </div>
      ` : `
      <button id="toggle-answer-btn" class="answer-toggle-btn" onclick="toggleAnswer()">显示答案</button>
      <div id="answer-text" class="answer-box" style="display: none;">
        <div class="answer-content">${q.answer}</div>
      </div>
      `}
      ${isCode && typeof restoreCodeDraft === 'function' ? `<script>setTimeout(restoreCodeDraft.bind(null, '${q.id}'), 0)</script>` : ''}
    </div>
    <div class="detail-footer">
      <div class="nav-buttons">
        ${prev ? `<button class="secondary-btn" onclick="navigateTo('question', '${prev.id}')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
          上一题
        </button>` : '<span></span>'}
        <div class="action-buttons">
          <button class="icon-btn large ${isBookmarked ? 'active' : ''}" onclick="toggleBookmark('${q.id}')" title="收藏">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </button>
          <button class="icon-btn large ${isCompleted ? 'active' : ''}" onclick="toggleComplete('${q.id}')" title="已掌握">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </button>
        </div>
        ${next ? `<button class="secondary-btn" onclick="navigateTo('question', '${next.id}')">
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
          <button class="primary-btn" onclick="navigateTo('questions')">
            开始刷题
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
          <button class="primary-btn" onclick="state.mode='practice'; state.practiceQueue=[]; state.practiceFinished=false; navigateTo('practice')">
            开始自测
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </button>
          <button class="secondary-btn" onclick="navigateTo('stats')">
            查看进度
          </button>
          ${dueCount > 0 ? `<button class="secondary-btn" onclick="startReview()" id="home-review-btn">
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
          return `<div class="topic-card" onclick="setFilter('${t.name}')">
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
        ${recent.map(q => `<div class="recent-item" onclick="navigateTo('question', '${q.id}')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-pear)" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>
          <span>${q.topic}</span>
        </div>`).join('')}
      </div>
    </section>` : ''}

    <section class="cta-section">
      <div class="cta-card">
        <h2 class="cta-title">每天进步一点点</h2>
        <p class="cta-subtitle">坚持刷题，面试不再紧张</p>
        <button class="primary-btn large" onclick="navigateTo('questions')">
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
          <input type="text" placeholder="搜索题目、考点..." value="${state.searchQuery}" oninput="handleSearch(event)" />
        </div>
        <button class="icon-btn" onclick="navigateTo('bookmarks')" title="收藏">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
        </button>
      </div>
    </div>
    <div class="filter-bar">
      <button class="filter-chip ${state.filter === 'all' ? 'active' : ''}" onclick="setFilter('all')">全部 (${BANK.length})</button>
      <button class="filter-chip ${state.filter === 'bookmarked' ? 'active' : ''}" onclick="setFilter('bookmarked')">收藏 (${state.bookmarkedIds.size})</button>
      <button class="filter-chip ${state.filter === 'completed' ? 'active' : ''}" onclick="setFilter('completed')">已掌握 (${state.completedIds.size})</button>
      ${topics.map(t => `<button class="filter-chip ${state.filter === t.name ? 'active' : ''}" onclick="setFilter('${t.name}')">${t.name} (${t.count})</button>`).join('')}
    </div>
    <div class="questions-grid">
      ${qs.length > 0 ? qs.map(q => renderQuestionCard(q)).join('') : '<div class="empty-state">没有找到匹配的题目</div>'}
    </div>
  </div>`;
}

function renderQuestion() {
  const q = BANK.find(x => x.id === state.currentQuestionId);
  if (!q) return navigateTo('questions');
  return renderQuestionDetail(q);
}

function renderBookmarks() {
  const qs = BANK.filter(q => state.bookmarkedIds.has(q.id));
  return `<div class="bookmarks-page">
    <div class="questions-header">
      <h1 class="page-title">我的收藏</h1>
      <button class="back-btn" onclick="navigateTo('questions')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        返回题库
      </button>
    </div>
    <div class="questions-grid">
      ${qs.length > 0 ? qs.map(q => renderQuestionCard(q)).join('') : '<div class="empty-state">还没有收藏题目，去题库看看吧</div>'}
    </div>
  </div>`;
}

function renderWrongBook() {
  const wrongQs = getWrongQuestions();
  const wrongCount = Object.keys(state.wrongHistory).filter(id => state.wrongHistory[id] && state.wrongHistory[id].count > 0).length;
  return `<div class="bookmarks-page">
    <div class="questions-header">
      <h1 class="page-title">错题本</h1>
      <div class="header-actions">
        ${wrongCount > 0 ? `<button class="primary-btn" onclick="startWrongPractice()">
          定向训练
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>` : ''}
        <button class="back-btn" onclick="navigateTo('home')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          返回首页
        </button>
      </div>
    </div>
    ${wrongCount === 0 ? '<div class="empty-state">还没有错题记录。做完一次自测后会自动收集错题到此处。</div>' : `
    <div class="wrong-stats">
      <div class="mini-stat"><div class="mini-stat-value">${wrongCount}</div><div class="mini-stat-label">错题种类</div></div>
      <div class="mini-stat"><div class="mini-stat-value">${Object.values(state.wrongHistory).reduce((a, w) => a + (w ? w.count : 0), 0)}</div><div class="mini-stat-label">累计错次</div></div>
      <div class="mini-stat"><div class="mini-stat-value">${wrongQs.filter(q => state.completedIds.has(q.id)).length}</div><div class="mini-stat-label">已攻克</div></div>
    </div>
    <div class="questions-grid">
      ${wrongQs.map(q => {
        const w = state.wrongHistory[q.id] || { count: 0 };
        return `<article class="question-card wrong-card" onclick="navigateTo('question', '${q.id}')" data-id="${q.id}">
          <div class="card-header">
            <span class="topic-tag">${q.topic}</span>
            <span class="wrong-count-badge">错 ${w.count} 次</span>
          </div>
          <h3 class="question-title">${q.question}</h3>
          <div class="card-footer">
            <div class="tags">${q.type === 'code' ? '<span class="tag" style="background: var(--color-accent-amber)20;">代码题</span>' : ''}</div>
            <button class="secondary-btn small" onclick="clearWrongHistory('${q.id}'); event.stopPropagation();">移除</button>
          </div>
        </article>`;
      }).join('')}
    </div>
    <div class="stats-actions">
      <button class="secondary-btn" onclick="if(confirm('确定清空所有错题记录吗？')) clearWrongHistory()">清空错题本</button>
    </div>
    `}
  </div>`;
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
      <button class="secondary-btn" onclick="if(confirm('确定要清空所有进度吗？')) { state.bookmarkedIds.clear(); state.completedIds.clear(); saveState(); render(); }">
        重置进度
      </button>
    </div>
  </div>`;
}

function startPractice() {
  let pool = BANK.slice();
  const s = state.practiceSettings;
  if (s.topic !== 'all') pool = pool.filter(q => q.topic === s.topic);
  if (s.difficulty !== 'all') pool = pool.filter(q => q.difficulty === s.difficulty);
  if (!pool.length) pool = BANK.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  state.practiceQueue = pool.slice(0, Math.min(s.count, pool.length));
  state.practiceIndex = 0;
  state.practiceWrong = [];
  state.practiceFinished = false;
  state.mode = 'practice';
  navigateTo('practice');
}

function answerPractice(questionId, chosenIndex, event) {
  event.stopPropagation();
  const q = BANK.find(x => x.id === questionId);
  if (!q) return;
  const correct = q.correct === chosenIndex;
  if (!correct) {
    state.practiceWrong.push({ id: q.id, chosen: chosenIndex, correct: q.correct });
    recordWrong(questionId, chosenIndex);
  }
  state.practiceIndex++;
  if (state.practiceIndex >= state.practiceQueue.length) {
    state.practiceFinished = true;
    navigateTo('practice-result');
  } else {
    render();
  }
}

function renderPracticeSettings() {
  const topics = Object.entries(BANK.reduce((acc, q) => { acc[q.topic] = (acc[q.topic] || 0) + 1; return acc; }, {}))
    .map(([name, count]) => ({ name, count }));
  return `<div class="practice-page">
    <div class="questions-header">
      <h1 class="page-title">自测练习</h1>
      <button class="back-btn" onclick="navigateTo('home')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        返回首页
      </button>
    </div>
    <div class="practice-settings">
      <div class="setting-row">
        <label class="setting-label">题目数量</label>
        <div class="setting-options">
          ${[5, 10, 20, BANK.length].map(n => `<button class="filter-chip ${state.practiceSettings.count === n ? 'active' : ''}" onclick="state.practiceSettings.count=${n}; render();">${n} 题</button>`).join('')}
        </div>
      </div>
      <div class="setting-row">
        <label class="setting-label">考点</label>
        <div class="setting-options">
          <button class="filter-chip ${state.practiceSettings.topic === 'all' ? 'active' : ''}" onclick="state.practiceSettings.topic='all'; render();">全部</button>
          ${topics.map(t => `<button class="filter-chip ${state.practiceSettings.topic === t.name ? 'active' : ''}" onclick="state.practiceSettings.topic='${t.name}'; render();">${t.name}</button>`).join('')}
        </div>
      </div>
      <div class="setting-row">
        <label class="setting-label">难度</label>
        <div class="setting-options">
          ${['all', '简单', '中等', '困难'].map(d => `<button class="filter-chip ${state.practiceSettings.difficulty === d ? 'active' : ''}" onclick="state.practiceSettings.difficulty='${d}'; render();">${d === 'all' ? '全部' : d}</button>`).join('')}
        </div>
      </div>
      <button class="primary-btn large" onclick="startPractice()" style="margin-top: var(--space-xl); width: 100%; justify-content: center;">
        开始自测
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </button>
    </div>
  </div>`;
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
      <button class="secondary-btn small" onclick="navigateTo('home')">退出</button>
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
        ${q.choices.map((c, i) => `<button class="choice-btn" onclick="answerPractice('${q.id}', ${i}, event)">${c}</button>`).join('')}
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
      <button class="secondary-btn" onclick="revealCodeSolution('${q.id}')">查看参考答案</button>
      <button class="primary-btn" onclick="submitCodePractice('${q.id}', event)">提交并下一题</button>
      <button class="secondary-btn" onclick="gradeCodePractice('${q.id}', true, event)">我答对了</button>
      <button class="secondary-btn" onclick="gradeCodePractice('${q.id}', false, event)">我答错了</button>
    </div>
    <div id="reference-solution" style="display: none;">
      <div class="code-hint-label" style="margin-top: var(--space-md);">参考答案</div>
      <pre class="code-block reference">${q.referenceSolution}</pre>
      <div class="code-hint-label" style="margin-top: var(--space-md);">评分要点</div>
      <div class="answer-content">${q.answer}</div>
    </div>
  </div>`;
}

function revealCodeSolution(qid) {
  const el = document.getElementById('reference-solution');
  if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function submitCodePractice(qid, event) {
  event && event.stopPropagation();
  const code = (document.getElementById('code-input') || {}).value || '';
  state.practiceIndex++;
  if (state.practiceIndex >= state.practiceQueue.length) {
    state.practiceFinished = true;
    navigateTo('practice-result');
  } else {
    render();
  }
}

function gradeCodePractice(qid, correct, event) {
  event && event.stopPropagation();
  if (!correct) recordWrong(qid, -1);
  state.practiceIndex++;
  if (state.practiceIndex >= state.practiceQueue.length) {
    state.practiceFinished = true;
    navigateTo('practice-result');
  } else {
    render();
  }
}

function renderPracticeResult() {
  const total = state.practiceQueue.length;
  const wrongCount = state.practiceWrong.length;
  const correctCount = total - wrongCount;
  const score = total ? Math.round((correctCount / total) * 100) : 0;
  const passed = score >= 60;
  return `<div class="practice-page result-page">
    <div class="result-card ${passed ? 'pass' : 'fail'}">
      <div class="result-emoji">${passed ? '🎉' : '💪'}</div>
      <h1 class="result-title">${passed ? '练习完成' : '继续加油'}</h1>
      <div class="result-score">${score}%</div>
      <div class="result-stats">
        <div class="result-stat"><div class="result-stat-value">${total}</div><div class="result-stat-label">总题数</div></div>
        <div class="result-stat"><div class="result-stat-value correct">${correctCount}</div><div class="result-stat-label">正确</div></div>
        <div class="result-stat"><div class="result-stat-value wrong">${wrongCount}</div><div class="result-stat-label">错误</div></div>
      </div>
      ${wrongCount > 0 ? `<div class="wrong-section">
        <h2 class="section-title">错题回顾</h2>
        <div class="wrong-list">
          ${state.practiceWrong.map(w => {
            const q = BANK.find(x => x.id === w.id);
            if (!q) return '';
            if (q.type === 'code') {
              return `<div class="wrong-item">
                <div class="wrong-question">${q.question}</div>
                <div class="wrong-correct">评分要点：${q.answer}</div>
                <pre class="code-block reference">${q.referenceSolution}</pre>
              </div>`;
            }
            return `<div class="wrong-item">
              <div class="wrong-question">${q.question}</div>
              <div class="wrong-answer">你的答案：${q.choices[w.chosen] || '-'}</div>
              <div class="wrong-correct">正确答案：${q.choices[w.correct]}</div>
              <div class="wrong-explanation">${q.answer}</div>
            </div>`;
          }).join('')}
        </div>
      </div>` : ''}
      <div class="result-actions">
        <button class="primary-btn large" onclick="startPractice()">再练一次</button>
        <button class="secondary-btn large" onclick="navigateTo('home')">返回首页</button>
      </div>
    </div>
  </div>`;
}

function render() {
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
  app.innerHTML = content;
  updateNav();
}

function updateNav() {
  const nav = document.querySelector('.floating-nav');
  if (!nav) return;
  const links = nav.querySelectorAll('.nav-link');
  links.forEach(link => {
    const page = link.dataset.page;
    if (page === state.page || (page === 'questions' && (state.page === 'question' || state.page === 'bookmarks'))) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  handleHashChange();
  window.addEventListener('hashchange', handleHashChange);
});

function init() {
  loadState();
  handleHashChange();
  window.addEventListener('hashchange', handleHashChange);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
setTimeout(() => {
  try { render(); } catch (e) { console.error('fallback render failed', e); }
}, 0);
