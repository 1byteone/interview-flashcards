/**
 * SM-2 Spaced Repetition Algorithm
 * Based on SuperMemo-2 (Piot Wozniak, 1987)
 * 
 * Usage:
 *   const sm2 = new SM2Engine();
 *   // Initial rating for new card
 *   sm2.grade(cardId, 3);  // 0=blackout, 1=hard, 2=ok, 3=easy
 *   // Subsequent reviews
 *   sm2.grade(cardId, 2);
 *   // Get next review due date
 *   const next = sm2.getNextReview(cardId);
 *   // Get today's review queue
 *   const dueCards = sm2.getDueCards(date);
 */

const SM2_CONFIG = {
  INTERVAL_FACTOR: 2.5,       // Base interval multiplier for easy reviews
  MIN_INTERVAL: 1,            // Minimum interval in days
  EASY_BONUS: 1.3,            // Bonus factor for easy rating (3)
  HARD_FACTOR: 0.8,           // Factor for hard rating (1)
  BLACKOUT_INTERVAL: 0,       // Reset interval on blackout (0)
  MAX_INTERVAL: 365,          // Maximum interval in days
  INITIAL_EASE: 2.5,          // Initial ease factor
  EASE_ADJUSTMENT: {
    0: -0.2,   // Blackout: reduce ease significantly
    1: -0.15,  // Hard: slight reduction
    2: 0.0,    // OK: no change
    3: 0.15    // Easy: increase
  }
};

class SM2Engine {
  constructor(storageKey = 'sm2-state') {
    this.storageKey = storageKey;
    this.cards = {};
    this._load();
  }

  /**
   * Grade a card review.
   * @param {string} cardId - The question ID
   * @param {number} quality - Rating: 0=blackout, 1=hard, 2=ok, 3=easy
   * @returns {object} Updated card state
   */
  grade(cardId, quality) {
    if (!this.cards[cardId]) {
      this._initCard(cardId);
    }

    const card = this.cards[cardId];
    const adj = SM2_CONFIG.EASE_ADJUSTMENT[quality];

    // Update ease factor
    card.easeFactor = Math.max(1.3, card.easeFactor + adj);

    // Calculate new interval
    if (quality === 0) {
      // Blackout: reset
      card.interval = 0;
      card.repetitions = 0;
    } else if (card.repetitions === 0) {
      card.interval = 1;
      card.repetitions = 1;
    } else if (card.repetitions === 1) {
      card.interval = 6;
      card.repetitions = 2;
    } else {
      card.interval = Math.round(
        card.interval * card.easeFactor * 
        (quality === 3 ? SM2_CONFIG.EASY_BONUS : 
         quality === 1 ? SM2_CONFIG.HARD_FACTOR : 1)
      );
      card.interval = Math.max(SM2_CONFIG.MIN_INTERVAL, card.interval);
      card.interval = Math.min(SM2_CONFIG.MAX_INTERVAL, card.interval);
      card.repetitions++;
    }

    card.lastReview = Date.now();
    card.nextReview = card.interval > 0 
      ? Date.now() + card.interval * 86400000 
      : 0;
    card.reviewCount = (card.reviewCount || 0) + 1;

    this._save();
    return { ...card };
  }

  /**
   * Initialize a new card.
   * @private
   */
  _initCard(cardId) {
    this.cards[cardId] = {
      id: cardId,
      interval: 0,
      repetitions: 0,
      easeFactor: SM2_CONFIG.INITIAL_EASE,
      lastReview: 0,
      nextReview: 0,
      reviewCount: 0,
      createdAt: Date.now()
    };
  }

  /**
   * Get cards due for review on a given date.
   * @param {Date|string} date - The date to check
   * @returns {Array} Due cards
   */
  getDueCards(date) {
    const checkDate = new Date(date).getTime();
    return Object.values(this.cards)
      .filter(c => c.nextReview <= checkDate)
      .sort((a, b) => a.nextReview - b.nextReview);
  }

  /**
   * Get the next review date for a card.
   * @param {string} cardId
   * @returns {number|null} Timestamp or null
   */
  getNextReview(cardId) {
    const card = this.cards[cardId];
    return card ? card.nextReview : null;
  }

  /**
   * Get all card states.
   * @returns {object}
   */
  getAllCards() {
    return { ...this.cards };
  }

  /**
   * Get card statistics.
   * @returns {object}
   */
  getStatistics() {
    const all = Object.values(this.cards);
    return {
      total: all.length,
      new: all.filter(c => c.repetitions === 0).length,
      learning: all.filter(c => c.repetitions > 0 && c.repetitions < 2).length,
      review: all.filter(c => c.repetitions >= 2).length,
      overdue: all.filter(c => c.nextReview > 0 && c.nextReview < Date.now()).length,
      avgEase: all.length > 0 
        ? (all.reduce((sum, c) => sum + c.easeFactor, 0) / all.length).toFixed(2)
        : 0
    };
  }

  /**
   * Reset a card (forget it).
   * @param {string} cardId
   */
  reset(cardId) {
    if (this.cards[cardId]) {
      this._initCard(cardId);
      this._save();
    }
  }

  /**
   * Clear all data.
   */
  clear() {
    this.cards = {};
    this._save();
  }

  /**
   * Load from localStorage.
   * @private
   */
  _load() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        this.cards = JSON.parse(saved);
      }
    } catch (e) {
      console.error('SM2 load failed:', e);
    }
  }

  /**
   * Save to localStorage.
   * @private
   */
  _save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.cards));
    } catch (e) {
      console.error('SM2 save failed:', e);
    }
  }
}

// Export for use in app.js
const sm2 = new SM2Engine('sm2-state');
