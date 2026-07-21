/**
 * SM-2 simplified spaced repetition engine.
 * Exposes global SM2Engine for app.js.
 */

const SM2Defaults = Object.freeze({
  ease: 2.5,
  interval: 0,
  reps: 0,
  minEase: 1.3,
  step1: 1,
  step2: 6
});

class SM2Engine {
  constructor() {
    this.items = new Map();
    this.load();
  }

  key(questionId) {
    return 'sm2:' + questionId;
  }

  getItem(questionId) {
    const stored = localStorage.getItem(this.key(questionId));
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { /* ignore */ }
    }
    return { ...SM2Defaults, questionId };
  }

  setItem(questionId, data) {
    localStorage.setItem(this.key(questionId), JSON.stringify(data));
    this.items.set(questionId, data);
  }

  update(questionId, quality) {
    const current = this.getItem(questionId);
    let ease = current.ease;
    let interval = current.interval;
    let reps = current.reps;

    if (quality >= 3) {
      if (reps === 0) interval = SM2Defaults.step1;
      else if (reps === 1) interval = SM2Defaults.step2;
      else interval = Math.round(interval * ease);
      ease += 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
      reps += 1;
    } else {
      reps = 0;
      interval = SM2Defaults.step1;
    }
    if (ease < SM2Defaults.minEase) ease = SM2Defaults.minEase;

    const dueDate = this.addDays(new Date(), Math.max(1, Math.round(interval)));
    const next = {
      questionId,
      ease: Number(ease.toFixed(2)),
      interval,
      reps,
      dueDate: dueDate.toISOString().split('T')[0]
    };
    this.setItem(questionId, next);
    return next;
  }

  isDue(questionId) {
    const item = this.getItem(questionId);
    if (!item.dueDate) return true;
    return new Date(item.dueDate) <= new Date();
  }

  getDueIds(allIds) {
    return allIds.filter(id => this.isDue(id));
  }

  importState(data) {
    if (!data || !Array.isArray(data.items)) return;
    data.items.forEach(entry => {
      this.setItem(entry.questionId, entry);
    });
  }

  exportState() {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      items: Array.from(this.items.entries()).map(([id, data]) => ({ ...data, questionId: id }))
    };
  }

  load() {
    try {
      const raw = localStorage.getItem('interview-flashcards-v1:sm2');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) {
          parsed.items.forEach(entry => {
            const id = entry.questionId || entry.id;
            if (id) this.items.set(id, entry);
          });
        }
      }
    } catch (e) { /* ignore */ }
  }

  persist() {
    try {
      localStorage.setItem('interview-flashcards-v1:sm2', JSON.stringify(this.exportState()));
    } catch (e) { console.error('SM2 persist failed', e); }
  }

  addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  stats(allIds) {
    let due = 0;
    let newCount = 0;
    let learning = 0;
    let mature = 0;
    allIds.forEach(id => {
      const item = this.getItem(id);
      if (item.reps === 0) newCount++;
      else if (item.reps < 4) learning++;
      else mature++;
      if (this.isDue(id)) due++;
    });
    return { total: allIds.length, due, newCount, learning, mature };
  }
}

window.SM2Engine = SM2Engine;
window.SM2Defaults = SM2Defaults;
